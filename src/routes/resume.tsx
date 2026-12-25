import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, FileText, FolderOpen, Info, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { useRef, useState } from "react";

export const Route = createFileRoute("/resume")({
  head: () => ({ meta: [
    { title: "My Resume | AI Interviewer" },
    { name: "description", content: "Manage a resume locally for the AI Interviewer frontend prototype." },
    { property: "og:title", content: "My Resume | AI Interviewer" },
    { property: "og:description", content: "Preview resume management in the AI Interviewer prototype." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ResumePage,
});

function ResumePage() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");

  function chooseFile(candidate: File | undefined) {
    if (!candidate) return;
    if (candidate.type !== "application/pdf" && !candidate.name.toLowerCase().endsWith(".pdf")) {
      setMessage("Choose a PDF file. Nothing was uploaded.");
      return;
    }
    setMessage("");
    setFile(candidate);
  }

  return (
    <div className="page-stack">
      <header className="page-intro"><div><div className="eyebrow">YOUR MATERIALS</div><h1>My Resume</h1><p>Keep a resume close by for more relevant interview practice. In this prototype, files stay in this browser session and are never uploaded.</p></div><span className="sample-tag sample-tag-soft">LOCAL PREVIEW ONLY</span></header>
      <div className="sample-notice" role="note"><Info size={16} aria-hidden="true" /><span><strong>Nothing leaves this browser.</strong> Resume storage and AI processing are not connected in this preview.</span></div>
      <section className="surface-card resume-upload-card">
        <div className="section-title-row"><div><div className="eyebrow">RESUME LIBRARY</div><h2>{file ? "Selected resume" : "Add a resume"}</h2></div>{file && <span className="status-chip"><Check size={13} /> Selected locally</span>}</div>
        <div className="drop-zone" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); chooseFile(event.dataTransfer.files.item(0) ?? undefined); }}>
          <div className="drop-icon"><UploadCloud size={22} aria-hidden="true" /></div>
          <h3>{file ? file.name : "Drop a PDF here"}</h3>
          <p>{file ? `${(file.size / 1024).toFixed(0)} KB · selected in this browser session` : "PDF format · file selection only, not a cloud upload"}</p>
          <input ref={fileInput} className="visually-hidden" type="file" accept="application/pdf,.pdf" aria-label="Choose a resume PDF" onChange={(event) => chooseFile(event.currentTarget.files?.[0])} />
          <button type="button" className="button button-outline" onClick={() => fileInput.current?.click()}><FolderOpen size={15} />{file ? "Replace file" : "Browse files"}</button>
          {message && <p className="form-error" role="alert">{message}</p>}
        </div>
        {file ? (
          <div className="file-summary"><div className="file-icon"><FileText size={18} /></div><div className="file-meta"><strong>{file.name}</strong><span>Local browser selection · not uploaded or processed</span></div><button type="button" className="icon-button remove-file" aria-label="Remove selected resume" onClick={() => { setFile(null); setMessage(""); if (fileInput.current) fileInput.current.value = ""; }}><Trash2 size={16} /></button></div>
        ) : (
          <div className="empty-resume"><div className="file-icon"><FileText size={18} /></div><div><strong>No resume selected</strong><span>Upload status and processing are inactive in this preview.</span></div></div>
        )}
      </section>
      <section className="info-panel"><div className="info-panel-icon"><Info size={17} /></div><div><strong>How your resume will help later</strong><p>In a connected version, your resume can help tailor questions to your experience and target role. No resume analysis happens in this frontend prototype.</p></div></section>
      <div className="page-actions"><Link className="button button-muted" to="/">Back to dashboard</Link><Link className="button button-gold" to="/start-interview">Continue to interview setup <RefreshCw size={14} /></Link></div>
    </div>
  );
}