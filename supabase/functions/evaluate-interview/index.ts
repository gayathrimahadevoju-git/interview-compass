
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function parseEvaluation(raw: string) {
  const cleaned = raw.trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) {
    throw new Error("Sarvam returned invalid evaluation JSON.");
  }

  const result = JSON.parse(cleaned.slice(start, end + 1));

  const score = (value: unknown) => {
    const n = Number(value);
    if (!Number.isFinite(n)) throw new Error("Invalid evaluation score.");
    return Math.max(0, Math.min(100, Math.round(n)));
  };

  if (!Array.isArray(result.strengths) ||
      !Array.isArray(result.improvements) ||
      !Array.isArray(result.question_reviews)) {
    throw new Error("Evaluation response is missing required sections.");
  }

  return {
    overall_score: score(result.overall_score),
    scores: {
      technical_knowledge: score(result.scores?.technical_knowledge),
      answer_relevance: score(result.scores?.answer_relevance),
      communication_clarity: score(result.scores?.communication_clarity),
      problem_solving: score(result.scores?.problem_solving),
      question_reviews: result.question_reviews,
    },
    strengths: result.strengths.map(String),
    improvements: result.improvements.map(String),
    feedback: String(result.feedback ?? ""),
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") return reply({ error: "Method not allowed." }, 405);

  try {
    const authorization = req.headers.get("Authorization");
    if (!authorization?.startsWith("Bearer ")) {
      return reply({ error: "Please sign in again." }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ??
      Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
    const sarvamKey = Deno.env.get("SARVAM_API_KEY");

    if (!supabaseUrl || !anonKey || !sarvamKey) {
      return reply({ error: "Evaluation service is not configured." }, 500);
    }

    const supabase = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError || !auth.user) {
      return reply({ error: "Invalid login session." }, 401);
    }

    const body = await req.json();
    const sessionId = String(body.sessionId ?? "").trim();
    if (!sessionId) return reply({ error: "sessionId is required." }, 400);

    const { data: session, error: sessionError } = await supabase
      .from("interview_sessions")
      .select("id,user_id,resume_id,job_role,job_description,status")
      .eq("id", sessionId)
      .eq("user_id", auth.user.id)
      .maybeSingle();

    if (sessionError) throw sessionError;
    if (!session) return reply({ error: "Interview session not found." }, 404);
    if (session.status !== "completed") {
      return reply({ error: "Complete the interview before requesting evaluation." }, 409);
    }

    const { data: resume, error: resumeError } = await supabase
      .from("resumes")
      .select("extracted_text")
      .eq("id", session.resume_id)
      .eq("user_id", auth.user.id)
      .maybeSingle();

    if (resumeError) throw resumeError;

    const { data: questions, error: questionError } = await supabase
      .from("interview_questions")
      .select("id,question_text,question_order,category")
      .eq("session_id", sessionId)
      .order("question_order", { ascending: true });

    if (questionError) throw questionError;

    const { data: answers, error: answerError } = await supabase
      .from("interview_answers")
      .select("question_id,answer_text")
      .eq("session_id", sessionId);

    if (answerError) throw answerError;
    if (!answers?.length) {
      return reply({ error: "No candidate answers were saved for this interview." }, 409);
    }

    const answerHistory = (questions ?? []).map((q) => ({
      question: q.question_text,
      category: q.category,
      answer: answers.find((a) => a.question_id === q.id)?.answer_text ?? null,
    }));

    const prompt = {
      role: session.job_role,
      job_description: session.job_description,
      candidate_resume: resume?.extracted_text ?? "",
      interview_questions_and_answers: answerHistory,
      instructions: [
        "Evaluate only the candidate's actual answers. Do not invent information.",
        "Include the introduction and all follow-up answers in the evaluation.",
        "A skipped or unanswered question should receive an appropriate low score, not fabricated credit.",
        "Assess technical correctness, relevance, communication and problem-solving.",
        "Be fair to the selected role and candidate experience level.",
        "Do not penalise accent, gender, language background or speaking style.",
        "Give practical explanations for incorrect or unanswered technical questions.",
        "Return valid JSON only.",
      ],
      required_json: {
        overall_score: "integer 0-100",
        scores: {
          technical_knowledge: "integer 0-100",
          answer_relevance: "integer 0-100",
          communication_clarity: "integer 0-100",
          problem_solving: "integer 0-100",
        },
        strengths: ["specific observed strength"],
        improvements: ["specific improvement with practical advice"],
        feedback: "overall personalised summary",
        question_reviews: [{
          question: "question text",
          answer: "candidate answer or null",
          score: "integer 0-100",
          assessment: "what was correct or missing",
          suggested_answer: "example of a stronger answer",
        }],
      },
    };

    const response = await fetch("https://api.sarvam.ai/v2/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": sarvamKey,
      },
      body: JSON.stringify({
        model: "sarvam-105b-conversations",
        messages: [
          {
            role: "system",
            content: "You are an expert technical interviewer and fair interview evaluator. Return only valid JSON matching the requested structure.",
          },
          { role: "user", content: JSON.stringify(prompt) },
        ],
        temperature: 0.2,
        max_tokens: 5000,
      }),
      signal: AbortSignal.timeout(90000),
    });

    const result = await response.json().catch(() => null);
    if (!response.ok) {
      console.error("Sarvam evaluation error:", response.status, result);
      throw new Error(`Sarvam evaluation failed (${response.status}).`);
    }

    const content = result?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) {
      throw new Error("Sarvam returned an empty evaluation.");
    }

    const evaluation = parseEvaluation(content);

    const { data: saved, error: saveError } = await supabase
      .from("interview_evaluations")
      .insert({
        session_id: sessionId,
        overall_score: evaluation.overall_score,
        scores: evaluation.scores,
        strengths: evaluation.strengths,
        improvements: evaluation.improvements,
        feedback: evaluation.feedback,
      })
      .select("id")
      .single();

    if (saveError) throw saveError;

    return reply({
      ok: true,
      evaluationId: saved.id,
      evaluation,
    });
  } catch (error) {
    console.error("evaluate-interview error:", error);
    return reply({
      error: error instanceof Error
        ? error.message
        : "Unexpected evaluation error.",
    }, 500);
  }
});
