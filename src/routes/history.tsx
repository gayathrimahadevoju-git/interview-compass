import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BriefcaseBusiness, CalendarDays, FileText, Search } from "lucide-react";

const sessions = [
  { role: "Python Developer", type: "Technical", date: "May 18, 2025", duration: "30 min", score: "86", level: "Fresher" },
  { role: "Data Analyst", type: "Behavioural", date: "May 15, 2025", duration: "30 min", score: "79", level: "Intermediate" },
  { role: "AI Engineer", type: "Mixed practice", date: "May 12, 2025", duration: "45 min", score: "82", level: "Fresher" },
  { role: "Software Developer", type: "Technical", date: "May 08, 2025", duration: "15 min", score: "76", level: "Fresher" },
];

export const Route = createFileRoute("/history")({
  head: () => ({ meta: [
    { title: "Interview History | AI Interviewer" },
    { name: "description", content: "Browse illustrative interview history records in the frontend prototype." },
    { property: "og:title", content: "Interview History | AI Interviewer" },
    { property: "og:description", content: "Sample sessions and report links for preview only." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: HistoryPage,
});

function HistoryPage() {
  return (
    <div className="page-stack">
      <header className="page-intro"><div><div className="eyebrow">LOOK HOW FAR YOU’VE COME</div><h1>Interview history</h1><p>Revisit practice sessions and sample reports. These example records are not actual user history.</p></div><Link className="button button-gold" to="/start-interview">Start a session <ArrowRight size={15} /></Link></header>
      <div className="sample-notice" role="note"><span className="sample-notice-mark">i</span><span><strong>Sample records only.</strong> Session dates, scores, and role history below are fictional preview content.</span><span className="sample-tag">SAMPLE DATA</span></div>
      <section className="history-summary"><article className="surface-card history-stat"><span className="summary-icon"><BriefcaseBusiness size={17} /></span><div><span>Practice sessions</span><strong>12</strong><small>Sample total</small></div></article><article className="surface-card history-stat"><span className="summary-icon"><FileText size={17} /></span><div><span>Roles explored</span><strong>4</strong><small>Sample role count</small></div></article><article className="surface-card history-stat"><span className="summary-icon"><CalendarDays size={17} /></span><div><span>Latest session</span><strong>May 18</strong><small>Illustrative date</small></div></article></section>
      <section className="surface-card history-table-card"><div className="card-heading-row"><div><div className="eyebrow">YOUR SESSIONS</div><h2>Previous practice</h2></div><span className="history-search-label"><Search size={14} /> Sample library</span></div><div className="table-scroll"><table className="data-table history-table"><thead><tr><th>ROLE</th><th>SESSION TYPE</th><th>DATE</th><th>DURATION</th><th>SCORE</th><th><span className="sr-only">Report</span></th></tr></thead><tbody>{sessions.map((session) => <tr key={session.role}><td><span className="role-cell-icon"><BriefcaseBusiness size={14} /></span><span>{session.role}<small className="table-subline">{session.level} · sample</small></span></td><td>{session.type}</td><td>{session.date}</td><td>{session.duration}</td><td><span className="score-pill">{session.score}</span></td><td><Link className="row-action" to="/report" aria-label={`Open sample report for ${session.role}`}><ArrowRight size={15} /></Link></td></tr>)}</tbody></table></div><div className="table-footer"><span>Showing 4 illustrative sessions</span><span>Sample data · not persisted</span></div></section>
      <section className="info-panel"><div className="info-panel-icon"><FileText size={17} /></div><div><strong>Reports are examples</strong><p>Opening a report displays the same clearly labeled sample report; no evaluation or interview has taken place.</p></div><Link className="text-link" to="/report">Open sample report <ArrowRight size={14} /></Link></section>
    </div>
  );
}