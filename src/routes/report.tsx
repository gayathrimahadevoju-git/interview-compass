import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleHelp,
  FileText,
  Lightbulb,
  MessageCircle,
  Target,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "../supabase";

type QuestionReview = {
  question?: string;
  answer?: string | null;
  score?: number;
  assessment?: string;
  suggested_answer?: string;
};

type Evaluation = {
  overall_score: number;
  scores: {
    technical_knowledge?: number;
    answer_relevance?: number;
    communication_clarity?: number;
    problem_solving?: number;
    question_reviews?: QuestionReview[];
  };
  strengths: string;
  improvements: string;
  feedback: string;
  created_at?: string;
};

export const Route = createFileRoute("/report")({
  validateSearch: z.object({
    sessionId: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { title: "Interview Report | DevaHire AI" },
      {
        name: "description",
        content: "Your personalised AI interview evaluation.",
      },
    ],
  }),
  component: ReportPage,
});

function ReportPage() {
  const { sessionId } = Route.useSearch();

  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [role, setRole] = useState("Your interview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadReport() {
      if (!sessionId) {
        setError("No interview session was provided. Open a completed interview from your history.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const { data: session, error: sessionError } = await supabase
          .from("interview_sessions")
          .select("job_role")
          .eq("id", sessionId)
          .maybeSingle();

        if (sessionError) throw sessionError;

        const { data, error: evaluationError } = await supabase
          .from("interview_evaluations")
          .select("overall_score, scores, strengths, improvements, feedback, created_at")
          .eq("session_id", sessionId)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (evaluationError) throw evaluationError;

        if (!data) {
          throw new Error("No evaluation report was found for this interview.");
        }

        if (active) {
          setRole(session?.job_role || "Completed interview");
          setEvaluation(data as Evaluation);
        }
      } catch (err) {
        console.error("Report loading error:", err);
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your interview report."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadReport();

    return () => {
      active = false;
    };
  }, [sessionId]);

  const listItems = (value: string | string[] | null | undefined) => {
    if (Array.isArray(value)) return value;
    return value
      ? value.split("\n").map((item) => item.trim()).filter(Boolean)
      : [];
  };

  if (loading) {
    return (
      <div className="page-stack">
        <section className="surface-card" style={{ padding: 30, textAlign: "center" }}>
          <h2>Preparing your interview report...</h2>
          <p>Loading your saved evaluation from DevaHire AI.</p>
        </section>
      </div>
    );
  }

  if (error || !evaluation) {
    return (
      <div className="page-stack">
        <div className="report-back-row">
          <Link to="/history" className="text-link">
            <ArrowLeft size={14} /> Back to interview history
          </Link>
        </div>
        <section className="surface-card" style={{ padding: 25 }}>
          <h2>Report unavailable</h2>
          <p>{error || "Your evaluation could not be loaded."}</p>
          <Link className="button button-primary" to="/history">
            View interview history
          </Link>
        </section>
      </div>
    );
  }

  const strengths = listItems(evaluation.strengths);
  const improvements = listItems(evaluation.improvements);
  const reviews = evaluation.scores?.question_reviews ?? [];

  const metrics = [
    {
      title: "TECHNICAL KNOWLEDGE",
      score: evaluation.scores?.technical_knowledge ?? 0,
      icon: <Target size={16} />,
    },
    {
      title: "ANSWER RELEVANCE",
      score: evaluation.scores?.answer_relevance ?? 0,
      icon: <Check size={16} />,
    },
    {
      title: "COMMUNICATION CLARITY",
      score: evaluation.scores?.communication_clarity ?? 0,
      icon: <MessageCircle size={16} />,
    },
    {
      title: "PROBLEM SOLVING",
      score: evaluation.scores?.problem_solving ?? 0,
      icon: <Lightbulb size={16} />,
    },
  ];

  return (
    <div className="page-stack">
      <div className="report-back-row">
        <Link to="/history" className="text-link">
          <ArrowLeft size={14} /> Back to interview history
        </Link>
        <span className="sample-tag">AI GENERATED REPORT</span>
      </div>

      <section className="report-hero">
        <div className="report-hero-copy">
          <div className="eyebrow eyebrow-on-dark">
            YOUR PERSONAL INTERVIEW EVALUATION
          </div>
          <h1>Interview performance report</h1>
          <p>{role}</p>
          <div className="report-meta">
            <span>DevaHire AI</span>
            <i />
            <span>Completed interview</span>
          </div>
        </div>
        <div className="report-score-orb">
          <span>{evaluation.overall_score}</span>
          <small>YOUR SCORE / 100</small>
        </div>
      </section>

      <section className="surface-card" style={{ padding: 20 }}>
        <div className="insight-title">
          <span className="insight-icon">
            <TrendingUp size={16} />
          </span>
          <div>
            <div className="eyebrow">DEVA'S OVERALL FEEDBACK</div>
            <h2>Interview summary</h2>
          </div>
        </div>
        <p style={{ lineHeight: 1.7, marginTop: 14 }}>
          {evaluation.feedback || "No overall feedback was provided."}
        </p>
      </section>

      <section className="report-metrics">
        {metrics.map((metric) => (
          <article className="surface-card report-metric" key={metric.title}>
            <span className="summary-icon">{metric.icon}</span>
            <div className="eyebrow">{metric.title}</div>
            <strong>
              {metric.score}<span>/100</span>
            </strong>
            <div className="meter-track">
              <span style={{ width: `${metric.score}%` }} />
            </div>
            <small>AI evaluated score</small>
          </article>
        ))}
      </section>

      <section className="report-insights">
        <article className="surface-card insight-card">
          <div className="insight-title">
            <span className="insight-icon insight-positive">
              <TrendingUp size={16} />
            </span>
            <div>
              <div className="eyebrow">WHAT WENT WELL</div>
              <h2>Your strengths</h2>
            </div>
          </div>
          {strengths.length ? (
            <ul>
              {strengths.map((item, index) => <li key={index}>{item}</li>)}
            </ul>
          ) : <p>No strengths were returned.</p>}
        </article>

        <article className="surface-card insight-card">
          <div className="insight-title">
            <span className="insight-icon">
              <Lightbulb size={16} />
            </span>
            <div>
              <div className="eyebrow">ROOM TO GROW</div>
              <h2>Areas to improve</h2>
            </div>
          </div>
          {improvements.length ? (
            <ul>
              {improvements.map((item, index) => <li key={index}>{item}</li>)}
            </ul>
          ) : <p>No improvement suggestions were returned.</p>}
        </article>
      </section>

      <section className="surface-card answer-example">
        <div className="answer-example-heading">
          <div>
            <div className="eyebrow">DETAILED EVALUATION</div>
            <h2>Question-by-question review</h2>
          </div>
          <span className="sample-tag sample-tag-soft">
            {reviews.length} REVIEWS
          </span>
        </div>

        {reviews.length ? reviews.map((item, index) => (
          <article className="qa-block" key={index}>
            <div className="qa-label">
              <CircleHelp size={15} /> QUESTION {index + 1}
            </div>
            <p>{item.question || "Question unavailable"}</p>

            <div className="qa-block qa-answer">
              <div className="qa-label">
                <FileText size={15} /> YOUR ANSWER
              </div>
              <p>{item.answer || "No answer recorded."}</p>
            </div>

            <div className="sample-feedback">
              <Lightbulb size={15} />
              <p>
                <strong>Score: {item.score ?? "N/A"}/100</strong>
                <br />
                {item.assessment || "No assessment provided."}
              </p>
            </div>

            {item.suggested_answer && (
              <div className="sample-feedback">
                <Check size={15} />
                <p>
                  <strong>How to improve your answer:</strong>
                  <br />
                  {item.suggested_answer}
                </p>
              </div>
            )}
          </article>
        )) : (
          <p>No individual question reviews were returned by the evaluator.</p>
        )}
      </section>

      <section className="next-practice">
        <div>
          <div className="eyebrow">YOUR NEXT STEP</div>
          <h2>Keep improving with Deva.</h2>
          <p>Use this feedback to prepare for your next interview.</p>
        </div>
        <Link className="button button-gold" to="/start-interview">
          Practise again <ArrowRight size={15} />
        </Link>
      </section>
    </div>
  );
}
