
import { useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Sparkles, ShieldCheck } from "lucide-react";
import { supabase } from "../supabase";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
});

function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const result = isLogin
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });

      if (result.error) throw result.error;

      if (isLogin) {
        await navigate({ to: "/" });
      } else {
        setMessage("Account created! Please check your email to confirm your account.");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#F5F1E8",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "32px 20px",
      fontFamily: "inherit",
    }}>
      <div style={{
        width: "100%",
        maxWidth: "1050px",
        minHeight: "600px",
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        borderRadius: "24px",
        overflow: "hidden",
        background: "#FFFFFF",
        boxShadow: "0 24px 70px rgba(16,29,53,0.12)",
      }}>
        <section style={{
          background: "#101D35",
          color: "#F5F1E8",
          padding: "55px 48px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}>
          <div>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
            }}>
              <div style={{
                width: "52px",
                height: "52px",
                border: "1px solid #D6A84F",
                borderRadius: "14px",
                display: "grid",
                placeItems: "center",
                color: "#D6A84F",
                fontSize: "23px",
                fontFamily: "Georgia, serif",
              }}>AI</div>
              <div>
                <div style={{ fontSize: "22px", fontWeight: 700 }}>DevaHire AI</div>
                <div style={{
                  fontSize: "10px",
                  letterSpacing: "2px",
                  color: "#D6A84F",
                  marginTop: "4px",
                }}>CAREER PRACTICE STUDIO</div>
              </div>
            </div>

            <div style={{ marginTop: "105px" }}>
              <Sparkles color="#D6A84F" size={25} />
              <h1 style={{
                fontFamily: "Georgia, serif",
                fontSize: "clamp(38px, 4vw, 52px)",
                lineHeight: 1.13,
                fontWeight: 400,
                margin: "25px 0 20px",
              }}>
                Your next interview deserves your best.
              </h1>
              <p style={{
                color: "#C5CCDA",
                fontSize: "15px",
                lineHeight: 1.9,
                maxWidth: "380px",
              }}>
                Practice with an AI interviewer that understands your resume,
                adapts to your career goals, and helps you grow with every answer.
              </p>
            </div>
          </div>

          <div style={{
            borderTop: "1px solid rgba(255,255,255,0.15)",
            paddingTop: "22px",
            color: "#C5CCDA",
            fontSize: "12px",
          }}>
            <ShieldCheck size={15} color="#D6A84F" style={{ verticalAlign: "middle", marginRight: 8 }} />
            Your career journey. Your private practice space.
          </div>
        </section>

        <section style={{
          padding: "65px 48px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}>
          <div style={{
            color: "#A27B30",
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "2px",
          }}>
            WELCOME TO DEVAHIRE AI
          </div>

          <h2 style={{
            color: "#101D35",
            fontFamily: "Georgia, serif",
            fontSize: "34px",
            fontWeight: 400,
            margin: "16px 0 10px",
          }}>
            {isLogin ? "Welcome back." : "Create your account."}
          </h2>

          <p style={{
            color: "#777D89",
            fontSize: "14px",
            marginBottom: "34px",
            lineHeight: 1.7,
          }}>
            {isLogin
              ? "Sign in to continue your interview preparation."
              : "Start building confidence for your next opportunity."}
          </p>

          <form onSubmit={handleSubmit}>
            <label style={labelStyle}>EMAIL ADDRESS</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={inputStyle}
            />

            <label style={{ ...labelStyle, marginTop: "22px" }}>PASSWORD</label>
            <input
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
              style={inputStyle}
            />

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                marginTop: "28px",
                padding: "16px",
                border: "none",
                borderRadius: "10px",
                background: "#D6A84F",
                color: "#101D35",
                fontSize: "15px",
                fontWeight: 700,
                cursor: loading ? "wait" : "pointer",
                opacity: loading ? 0.7 : 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
              }}
            >
              {loading ? "Please wait..." : isLogin ? "Sign in" : "Create account"}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>

          {message && (
            <p style={{
              marginTop: "18px",
              color: "#526B48",
              fontSize: "13px",
              lineHeight: 1.6,
            }}>{message}</p>
          )}

          <div style={{
            marginTop: "28px",
            textAlign: "center",
            color: "#777D89",
            fontSize: "14px",
          }}>
            {isLogin ? "New to DevaHire AI?" : "Already have an account?"}
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setMessage("");
              }}
              style={{
                border: "none",
                background: "transparent",
                color: "#A27B30",
                fontWeight: 700,
                cursor: "pointer",
                marginLeft: "6px",
                fontSize: "14px",
              }}
            >
              {isLogin ? "Create account" : "Sign in"}
            </button>
          </div>
        </section>
      </div>

      <style>{`
        @media (max-width: 700px) {
          main > div {
            grid-template-columns: 1fr !important;
          }
          main > div > section:first-child {
            padding: 32px 28px !important;
            min-height: 300px;
          }
          main > div > section:last-child {
            padding: 40px 28px !important;
          }
        }
        input:focus {
          outline: 2px solid #D6A84F;
          border-color: #D6A84F !important;
        }
      `}</style>
    </main>
  );
}

const labelStyle = {
  display: "block",
  color: "#344057",
  fontSize: "11px",
  fontWeight: 700,
  letterSpacing: "1.2px",
  marginBottom: "10px",
};

const inputStyle = {
  width: "100%",
  boxSizing: "border-box" as const,
  padding: "15px 14px",
  border: "1px solid #E2E0D9",
  borderRadius: "9px",
  background: "#FAF9F6",
  color: "#101D35",
  fontSize: "14px",
};
