import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock3,
  FileText,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";
import { supabase } from "../supabase";

const roles = [
  "Python Developer",
  "Data Analyst",
  "AI Engineer",
  "Software Developer",
  "Frontend Engineer",
  "Product Analyst",
];

const levels = ["Fresher", "Intermediate", "Experienced"];
const difficulties = ["Easy", "Medium", "Hard"];
const durations = ["15 min", "30 min", "45 min"];

type GeneratedQuestion = {
  question_number: number;
  question: string;
  category: string;
  difficulty: string;
  reason: string;
};

export const Route = createFileRoute("/start-interview")({
  head: () => ({
    meta: [
      { title: "Start Interview | DevaHire AI" },
      {
        name: "description",
        content: "Configure your personalised AI interview.",
      },
    ],
  }),
  component: StartInterviewPage,
});

function StartInterviewPage() {
  const navigate = useNavigate({ from: "/start-interview" });
  const [role, setRole] = useState("Python Developer");
  const [searchText, setSearchText] = useState("");
  const [level, setLevel] = useState("Fresher");
  const [difficulty, setDifficulty] = useState("Medium");
  const [duration, setDuration] = useState("30 min");

  const [resumeName, setResumeName] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [roleListOpen, setRoleListOpen] = useState(false);

  const filteredRoles = useMemo(
    () =>
      roles.filter((item) =>
        item.toLowerCase().includes(searchText.toLowerCase())
      ),
    [searchText]
  );

  async function generateQuestions() {
    setIsGenerating(true);
    setError("");

    try {
      // 1. Get the logged-in user.
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user) {
        throw new Error("Please sign in before starting an interview.");
      }

      // 2. Fetch the latest resume with extracted text.
      const { data: resumeData, error: resumeError } = await supabase
        .from("resumes")
        .select("id, file_name, extracted_text, created_at")
        .eq("user_id", user.id)
        .not("extracted_text", "is", null)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (resumeError) throw resumeError;

      if (!resumeData?.extracted_text?.trim()) {
        throw new Error(
          "No readable resume found. Please upload your PDF in My Resume first."
        );
      }

      setResumeName(resumeData.file_name);

      // 3. Generate five questions through the deployed Sarvam Edge Function.
      const { data, error: functionError } =
        await supabase.functions.invoke("generate-questions", {
          body: {
            resumeText: resumeData.extracted_text,
            jobRole: role,
            jobDescription: "",
            experienceLevel: level,
            difficulty,
          },
        });

      if (functionError) {
        throw new Error(
          functionError.message ||
            "Could not connect to the question generator."
        );
      }

      if (!data?.success || !Array.isArray(data.questions)) {
        throw new Error(
          data?.error || "Sarvam did not return valid interview questions."
        );
      }

      if (data.questions.length !== 5) {
        throw new Error(
          "Expected five questions, but received an unexpected response."
        );
      }

      // 4. Save the interview session in Supabase.
      const { data: sessionData, error: sessionError } = await supabase
        .from("interview_sessions")
        .insert({
          user_id: user.id,
          resume_id: resumeData.id,
          job_role: role,
          job_description: "",
        })
        .select("id")
        .single();

      if (sessionError) throw sessionError;

      if (!sessionData?.id) {
        throw new Error("The interview session could not be created.");
      }

      // 5. Save the five generated questions against this session.
      const questionRows = (data.questions as GeneratedQuestion[]).map(
        (item) => ({
          session_id: sessionData.id,
          question_text: item.question,
          question_order: item.question_number,
          category: item.category,
        })
      );

      const { error: questionsError } = await supabase
        .from("interview_questions")
        .insert(questionRows);

      if (questionsError) throw questionsError;

      // 6. Open the interview room with the saved session ID.
      await navigate({
        to: "/interview-room",
        search: {
          sessionId: sessionData.id,
          role,
          level,
          difficulty,
          duration,
        },
      });
    } catch (err) {
      console.error("Question generation / session creation error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while preparing your interview."
      );
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="page-stack">
      <header className="page-intro">
        <div>
          <div className="eyebrow">A THOUGHTFUL PLACE TO BEGIN</div>
          <h1>Set up your practice</h1>
          <p>
            Your resume will personalise the questions in your AI interview.
          </p>
        </div>
        <span className="sample-tag sample-tag-soft">AI POWERED</span>
      </header>

      <div className="setup-layout">
        <div className="setup-fields">
          <section className="surface-card setup-card">
            <div className="section-title-row">
              <div className="step-title">
                <span className="step-number">01</span>
                <div>
                  <h2>Choose your resume</h2>
                  <p>
                    DevaHire uses your latest uploaded resume to personalise
                    questions.
                  </p>
                </div>
              </div>
            </div>

            <div className="choice-card choice-card-active">
              <span className="choice-icon">
                <FileText size={17} />
              </span>
              <span className="choice-copy">
                <strong>{resumeName || "Latest uploaded resume"}</strong>
                <small>
                  {resumeName
                    ? "Resume selected successfully"
                    : "Your latest readable PDF will be selected automatically"}
                </small>
              </span>
              <span className="choice-check">
                <Check size={14} />
              </span>
            </div>

            <Link to="/resume" className="text-link setup-inline-link">
              Manage my resume <ArrowRight size={14} />
            </Link>
          </section>

          <section className="surface-card setup-card role-picker">
            <div className="step-title">
              <span className="step-number">02</span>
              <div>
                <h2>Choose a target role</h2>
                <p>Questions will be tailored to your selected role.</p>
              </div>
            </div>

            <label className="field-label" htmlFor="role-search">
              Search or choose a role
            </label>

            <div className="search-field">
              <Search size={16} aria-hidden="true" />
              <input
                id="role-search"
                type="search"
                value={searchText}
                placeholder={role}
                onFocus={() => setRoleListOpen(true)}
                onChange={(event) => {
                  setSearchText(event.currentTarget.value);
                  setRoleListOpen(true);
                }}
              />
              <ChevronDown size={15} aria-hidden="true" />
            </div>

            {roleListOpen && (
              <div
                className="role-options"
                role="listbox"
                aria-label="Suggested job roles"
              >
                {filteredRoles.length ? (
                  filteredRoles.map((item) => (
                    <button
                      key={item}
                      type="button"
                      role="option"
                      aria-selected={role === item}
                      className={
                        role === item
                          ? "role-option role-option-active"
                          : "role-option"
                      }
                      onClick={() => {
                        setRole(item);
                        setSearchText("");
                        setRoleListOpen(false);
                      }}
                    >
                      {item}
                      {role === item && <Check size={14} />}
                    </button>
                  ))
                ) : (
                  <div className="no-options">
                    No suggested role matches. Try Python Developer or Data
                    Analyst.
                  </div>
                )}
              </div>
            )}

            <div className="selected-role-note">
              <span className="sample-dot" /> Selected role:{" "}
              <strong>{role}</strong>
            </div>
          </section>

          <section className="surface-card setup-card">
            <div className="step-title">
              <span className="step-number">03</span>
              <div>
                <h2>Set your experience level</h2>
                <p>Questions will match your experience.</p>
              </div>
            </div>

            <div className="choice-grid choice-grid-3">
              {levels.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={level === item}
                  className={
                    level === item
                      ? "select-card select-card-active"
                      : "select-card"
                  }
                  onClick={() => setLevel(item)}
                >
                  <strong>{item}</strong>
                  <small>
                    {item === "Fresher"
                      ? "Starting out"
                      : item === "Intermediate"
                        ? "Growing experience"
                        : "Established practice"}
                  </small>
                </button>
              ))}
            </div>
          </section>

          <section className="surface-card setup-card">
            <div className="step-title">
              <span className="step-number">04</span>
              <div>
                <h2>Choose a difficulty</h2>
                <p>Control how challenging your questions will be.</p>
              </div>
            </div>

            <div className="choice-grid choice-grid-3">
              {difficulties.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={difficulty === item}
                  className={
                    difficulty === item
                      ? "select-card select-card-active"
                      : "select-card"
                  }
                  onClick={() => setDifficulty(item)}
                >
                  <strong>{item}</strong>
                  <small>
                    {item === "Easy"
                      ? "Build confidence"
                      : item === "Medium"
                        ? "Balanced practice"
                        : "Stretch yourself"}
                  </small>
                </button>
              ))}
            </div>
          </section>

          <section className="surface-card setup-card">
            <div className="step-title">
              <span className="step-number">05</span>
              <div>
                <h2>Set a duration</h2>
                <p>Choose your preferred interview length.</p>
              </div>
            </div>

            <div className="duration-options">
              {durations.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={duration === item}
                  className={
                    duration === item
                      ? "duration-option duration-option-active"
                      : "duration-option"
                  }
                  onClick={() => setDuration(item)}
                >
                  <Clock3 size={15} />
                  {item}
                </button>
              ))}
            </div>
          </section>
        </div>

        <aside className="surface-card config-summary">
          <div className="eyebrow">YOUR SESSION</div>
          <h2>Practice overview</h2>
          <p className="summary-caption">
            Your AI interview configuration.
          </p>

          <div className="summary-list">
            <div>
              <span>Resume</span>
              <strong>{resumeName || "Latest uploaded resume"}</strong>
            </div>
            <div>
              <span>Target role</span>
              <strong>{role}</strong>
            </div>
            <div>
              <span>Experience</span>
              <strong>{level}</strong>
            </div>
            <div>
              <span>Difficulty</span>
              <strong>{difficulty}</strong>
            </div>
            <div>
              <span>Duration</span>
              <strong>{duration}</strong>
            </div>
          </div>

          <div className="summary-disclosure">
            <ShieldCheck size={15} />
            <span>
              Your resume is retrieved from your authenticated Supabase
              account.
            </span>
          </div>

          <button
            type="button"
            className="button button-gold summary-button"
            onClick={generateQuestions}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <>Preparing your interview...</>
            ) : (
              <>
                <Sparkles size={16} />
                Start AI Interview
                <ArrowRight size={15} />
              </>
            )}
          </button>

          {error && (
            <p role="alert" className="error-message">
              {error}
            </p>
          )}

          <div className="summary-link">
            <Link to="/">Save for later and return</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
