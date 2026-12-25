import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { ArrowRight, BriefcaseBusiness, Check, ChevronDown, Clock3, FileText, Search, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";

const roles = ["Python Developer", "Data Analyst", "AI Engineer", "Software Developer", "Frontend Engineer", "Product Analyst"];
const levels = ["Fresher", "Intermediate", "Experienced"];
const difficulties = ["Easy", "Medium", "Hard"];
const durations = ["15 min", "30 min", "45 min"];

export const Route = createFileRoute("/start-interview")({
  head: () => ({ meta: [
    { title: "Start Interview | AI Interviewer" },
    { name: "description", content: "Configure a sample interview-room preview." },
    { property: "og:title", content: "Start Interview | AI Interviewer" },
    { property: "og:description", content: "Choose a role and preview the interview setup." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: StartInterviewPage,
});

function StartInterviewPage() {
  const navigate = useNavigate({ from: "/start-interview" });
  const [role, setRole] = useState("Python Developer");
  const [searchText, setSearchText] = useState("");
  const [level, setLevel] = useState("Fresher");
  const [difficulty, setDifficulty] = useState("Medium");
  const [duration, setDuration] = useState("30 min");
  const [resume, setResume] = useState("Sample resume (preview)");
  const [roleListOpen, setRoleListOpen] = useState(false);
  const filteredRoles = useMemo(() => roles.filter((item) => item.toLowerCase().includes(searchText.toLowerCase())), [searchText]);

  function openPreview() {
    void navigate({ to: "/interview-room", search: { role, level, difficulty, duration } });
  }

  return (
    <div className="page-stack">
      <header className="page-intro"><div><div className="eyebrow">A THOUGHTFUL PLACE TO BEGIN</div><h1>Set up your practice</h1><p>Choose the shape of your session. This configuration leads to a room preview; it does not start AI, audio, or video.</p></div><span className="sample-tag sample-tag-soft">PREVIEW ONLY</span></header>
      <div className="setup-layout">
        <div className="setup-fields">
          <section className="surface-card setup-card">
            <div className="section-title-row"><div className="step-title"><span className="step-number">01</span><div><h2>Choose your resume</h2><p>Select a sample option or visit My Resume.</p></div></div></div>
            <label className={`choice-card ${resume === "Sample resume (preview)" ? "choice-card-active" : ""}`}><input type="radio" name="resume" checked={resume === "Sample resume (preview)"} onChange={() => setResume("Sample resume (preview)")} /><span className="choice-icon"><FileText size={17} /></span><span className="choice-copy"><strong>Sample resume</strong><small>Illustrative option · no CV is attached</small></span><span className="choice-check"><Check size={14} /></span></label>
            <label className={`choice-card ${resume === "No resume selected" ? "choice-card-active" : ""}`}><input type="radio" name="resume" checked={resume === "No resume selected"} onChange={() => setResume("No resume selected")} /><span className="choice-icon"><BriefcaseBusiness size={17} /></span><span className="choice-copy"><strong>Continue without a resume</strong><small>No personalization is performed in this prototype</small></span><span className="choice-check"><Check size={14} /></span></label>
            <Link to="/resume" className="text-link setup-inline-link">Manage a local resume <ArrowRight size={14} /></Link>
          </section>

          <section className="surface-card setup-card role-picker">
            <div className="step-title"><span className="step-number">02</span><div><h2>Choose a target role</h2><p>Role selection is local to this preview.</p></div></div>
            <label className="field-label" htmlFor="role-search">Search or choose a role</label>
            <div className="search-field"><Search size={16} aria-hidden="true" /><input id="role-search" type="search" value={searchText} placeholder={role} onFocus={() => setRoleListOpen(true)} onChange={(event) => { setSearchText(event.currentTarget.value); setRoleListOpen(true); }} /><ChevronDown size={15} aria-hidden="true" /></div>
            {roleListOpen && <div className="role-options" role="listbox" aria-label="Suggested job roles">{filteredRoles.length ? filteredRoles.map((item) => <button key={item} type="button" role="option" aria-selected={role === item} className={role === item ? "role-option role-option-active" : "role-option"} onClick={() => { setRole(item); setSearchText(""); setRoleListOpen(false); }}>{item}{role === item && <Check size={14} />}</button>) : <div className="no-options">No suggested role matches. Try Python Developer or Data Analyst.</div>}</div>}
            <div className="selected-role-note"><span className="sample-dot" /> Selected role: <strong>{role}</strong></div>
          </section>

          <section className="surface-card setup-card">
            <div className="step-title"><span className="step-number">03</span><div><h2>Set your experience level</h2><p>Choose the level to display in the preview summary.</p></div></div>
            <div className="choice-grid choice-grid-3">{levels.map((item) => <button key={item} type="button" aria-pressed={level === item} className={level === item ? "select-card select-card-active" : "select-card"} onClick={() => setLevel(item)}><strong>{item}</strong><small>{item === "Fresher" ? "Starting out" : item === "Intermediate" ? "Growing experience" : "Established practice"}</small></button>)}</div>
          </section>

          <section className="surface-card setup-card">
            <div className="step-title"><span className="step-number">04</span><div><h2>Choose a difficulty</h2><p>Session difficulty is a configuration label only.</p></div></div>
            <div className="choice-grid choice-grid-3">{difficulties.map((item) => <button key={item} type="button" aria-pressed={difficulty === item} className={difficulty === item ? "select-card select-card-active" : "select-card"} onClick={() => setDifficulty(item)}><strong>{item}</strong><small>{item === "Easy" ? "Build confidence" : item === "Medium" ? "Balanced practice" : "Stretch yourself"}</small></button>)}</div>
          </section>

          <section className="surface-card setup-card">
            <div className="step-title"><span className="step-number">05</span><div><h2>Set a duration</h2><p>Choose a session length for the preview.</p></div></div>
            <div className="duration-options">{durations.map((item) => <button key={item} type="button" aria-pressed={duration === item} className={duration === item ? "duration-option duration-option-active" : "duration-option"} onClick={() => setDuration(item)}><Clock3 size={15} />{item}</button>)}</div>
          </section>
        </div>

        <aside className="surface-card config-summary"><div className="eyebrow">YOUR SESSION</div><h2>Practice overview</h2><p className="summary-caption">A local configuration preview—not a live interview.</p><div className="summary-list"><div><span>Resume</span><strong>{resume}</strong></div><div><span>Target role</span><strong>{role}</strong></div><div><span>Experience</span><strong>{level}</strong></div><div><span>Difficulty</span><strong>{difficulty}</strong></div><div><span>Duration</span><strong>{duration}</strong></div></div><div className="summary-disclosure"><ShieldCheck size={15} /><span>No camera, microphone, AI, or transcript will start.</span></div><button type="button" className="button button-gold summary-button" onClick={openPreview}>Preview interview room <ArrowRight size={15} /></button><div className="summary-link"><Link to="/">Save for later and return</Link></div></aside>
      </div>
    </div>
  );
}