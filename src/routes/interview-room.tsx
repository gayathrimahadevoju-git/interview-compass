import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, CameraOff, CheckCircle2, CircleHelp, FileText, MicOff, ShieldAlert, Sparkles, UserRound } from "lucide-react";
import { z } from "zod";

export const Route = createFileRoute("/interview-room")({
  validateSearch: z.object({ role: z.string().optional(), level: z.string().optional(), difficulty: z.string().optional(), duration: z.string().optional() }),
  head: () => ({ meta: [
    { title: "Interview Room Preview | AI Interviewer" },
    { name: "description", content: "A non-interactive interview-room preview. No AI, camera, microphone, or transcription is connected." },
    { property: "og:title", content: "Interview Room Preview | AI Interviewer" },
    { property: "og:description", content: "Preview the future interview-room interface." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: InterviewRoomPage,
});

function InterviewRoomPage() {
  const search = Route.useSearch();
  return (
    <main className="room-page">
      <header className="room-topbar"><Link to="/start-interview" className="room-back"><ArrowLeft size={16} /> Back to setup</Link><div className="room-brand"><span className="brand-mark">AI</span><span>AI Interviewer <small>ROOM PREVIEW</small></span></div><span className="room-status"><span /> INACTIVE PREVIEW</span></header>
      <div className="room-disclosure" role="note"><ShieldAlert size={18} /><div><strong>This is a visual preview—not a live interview.</strong><p>Nothing is being recorded or transmitted. AI voice, question generation, webcam, microphone, and live transcription are not connected.</p></div></div>
      <div className="room-content">
        <section className="room-main-column">
          <div className="room-session-heading"><div><div className="eyebrow">SESSION CONFIGURATION</div><h1>{search.role ?? "Python Developer"}</h1><p>{search.level ?? "Fresher"} <span>·</span> {search.difficulty ?? "Medium"} <span>·</span> {search.duration ?? "30 min"}</p></div><span className="sample-tag sample-tag-soft">NOT STARTED</span></div>
          <section className="question-panel"><div className="question-panel-top"><div><div className="eyebrow">INTERVIEWER PROMPT</div><span className="subtle-note">No active question</span></div><CircleHelp size={18} aria-hidden="true" /></div><div className="question-placeholder"><div className="question-mark"><Sparkles size={20} /></div><h2>Your opening question will appear here</h2><p>Question generation is not connected. No question has been generated or spoken.</p></div><div className="subtitle-box"><span>SUBTITLES</span><p>Subtitles will appear here when a speech service is connected.</p></div></section>
          <section className="transcript-panel"><div className="transcript-heading"><div><div className="eyebrow">LIVE TRANSCRIPT</div><h2>Candidate response</h2></div><span className="inactive-pill"><span /> Inactive</span></div><div className="transcript-empty"><FileText size={17} /><span>No speech is being captured or transcribed.</span></div></section>
        </section>

        <aside className="room-side-column">
          <section className="video-preview-card"><div className="video-preview-label"><span>INTERVIEWER</span><span className="inactive-pill"><span /> Offline</span></div><div className="ai-portrait" role="img" aria-label="Illustrative interviewer avatar placeholder"><div className="portrait-glow" /><div className="portrait-face"><UserRound size={52} strokeWidth={1.1} /></div><span className="portrait-orbit portrait-orbit-one" /><span className="portrait-orbit portrait-orbit-two" /></div><div className="interviewer-meta"><strong>Interviewer preview</strong><span>Voice not connected</span></div></section>
          <section className="candidate-preview-card"><div className="video-preview-label"><span>YOUR CAMERA</span><CameraOff size={15} /></div><div className="candidate-camera-placeholder"><CameraOff size={20} /><strong>Camera preview unavailable</strong><span>No video is captured in this prototype.</span></div><div className="mic-meter"><div className="mic-meter-top"><span>MICROPHONE INPUT</span><span>INACTIVE</span></div><div className="static-wave" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div><small>Static visual placeholder · no audio input</small></div></section>
          <section className="room-progress-card"><div className="room-progress-heading"><span>INTERVIEW PROGRESS</span><span>0 / 5</span></div><div className="progress-track"><span style={{ width: "0%" }} /></div><p>Preview only · no session is running</p></section>
        </aside>
      </div>
      <footer className="room-controls"><div className="control-group"><button className="media-control" type="button" disabled aria-label="Microphone inactive"><MicOff size={17} /><span>Microphone off</span></button><button className="media-control" type="button" disabled aria-label="Camera inactive"><CameraOff size={17} /><span>Camera off</span></button></div><div className="room-actions"><button className="button button-muted" type="button" disabled>End interview · not started</button><Link className="button button-outline" to="/report">View sample report</Link></div></footer>
      <div className="room-footnote"><CheckCircle2 size={14} /> This preview does not request device permissions or use external services.</div>
    </main>
  );
}