import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowDownRight, ArrowRight, ArrowUpRight, BriefcaseBusiness, FileText, Gauge, Sparkles } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard | AI Interviewer" },
      { name: "description", content: "Your interview practice studio dashboard, with clearly marked sample data." },
      { property: "og:title", content: "Dashboard | AI Interviewer" },
      { property: "og:description", content: "A premium interview practice studio prototype." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const stats = [
    { label: "Interviews completed", value: "12", detail: "Across 4 practice roles", icon: BriefcaseBusiness, change: "+3 this month" },
    { label: "Average score", value: "82", suffix: "/100", detail: "Across sample sessions", icon: Gauge, change: "+6 points" },
    { label: "Improvement", value: "+14", suffix: "%", detail: "Compared to first session", icon: ArrowUpRight, change: "Steady progress" },
    { label: "Roles practised", value: "04", detail: "Sample role history", icon: FileText, change: "Explore another role" },
  ];

  return (
    <div className="page-stack">
      <section className="welcome-panel">
        <div className="welcome-copy">
          <div className="eyebrow eyebrow-on-dark"><span className="eyebrow-dot" /> YOUR NEXT OPPORTUNITY STARTS HERE</div>
          <h1>Make your next interview<br className="desktop-break" /> your best one.</h1>
          <p>Build confidence through focused practice. Start with a role, and take it one thoughtful answer at a time.</p>
          <div className="welcome-actions">
            <Link className="button button-gold" to="/start-interview">Start a new interview <ArrowRight size={16} aria-hidden="true" /></Link>
            <span className="welcome-note"><Sparkles size={14} aria-hidden="true" /> Your practice space, at your pace</span>
          </div>
        </div>
        <div className="welcome-mark" aria-hidden="true">
          <div className="orbit orbit-outer" />
          <div className="orbit orbit-inner" />
          <div className="welcome-medallion"><span>AI</span><small>INTERVIEWER</small></div>
          <span className="medallion-caption">PRACTICE WITH PURPOSE</span>
        </div>
      </section>

      <div className="sample-notice" role="note">
        <span className="sample-notice-mark">i</span>
        <span><strong>Preview workspace.</strong> All scores, sessions, and candidate details shown here are sample data—not your interview history.</span>
        <span className="sample-tag">SAMPLE DATA</span>
      </div>

      <section className="stat-grid" aria-label="Sample interview statistics">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <article className="stat-card" key={stat.label}>
              <div className="stat-topline"><span>{stat.label}</span><span className={`stat-icon stat-icon-${index}`}><Icon size={17} aria-hidden="true" /></span></div>
              <div className="stat-number">{stat.value}<span className="stat-suffix">{stat.suffix}</span></div>
              <div className="stat-foot"><span>{stat.detail}</span><span className="stat-change">{stat.change}</span></div>
            </article>
          );
        })}
      </section>

      <div className="dashboard-grid">
        <section className="surface-card recent-card">
          <div className="card-heading-row">
            <div><div className="eyebrow">A LITTLE MOMENTUM</div><h2>Recent practice</h2></div>
            <Link className="text-link" to="/history">View history <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
          <div className="sample-inline"><span className="sample-dot" /> Example sessions for preview only</div>
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th scope="col">ROLE</th><th scope="col">PRACTICE TYPE</th><th scope="col">DATE</th><th scope="col">SCORE</th><th scope="col"><span className="sr-only">Report</span></th></tr></thead>
              <tbody>
                <tr><td><span className="role-cell-icon"><BriefcaseBusiness size={15} aria-hidden="true" /></span><span>Python Developer</span></td><td>Technical</td><td>May 18</td><td><span className="score-pill">86</span></td><td><Link className="row-action" to="/report" aria-label="View sample report for Python Developer"><ArrowRight size={16} /></Link></td></tr>
                <tr><td><span className="role-cell-icon role-cell-icon-olive"><Gauge size={15} aria-hidden="true" /></span><span>Data Analyst</span></td><td>Behavioural</td><td>May 15</td><td><span className="score-pill">79</span></td><td><Link className="row-action" to="/report" aria-label="View sample report for Data Analyst"><ArrowRight size={16} /></Link></td></tr>
                <tr><td><span className="role-cell-icon role-cell-icon-rose"><Sparkles size={15} aria-hidden="true" /></span><span>AI Engineer</span></td><td>Mixed</td><td>May 12</td><td><span className="score-pill">82</span></td><td><Link className="row-action" to="/report" aria-label="View sample report for AI Engineer"><ArrowRight size={16} /></Link></td></tr>
              </tbody>
            </table>
          </div>
          <div className="table-footer"><span>3 of 12 sample sessions</span><ArrowDownRight size={15} aria-hidden="true" /></div>
        </section>

        <aside className="side-stack">
          <section className="surface-card progress-card">
            <div className="card-heading-row"><div><div className="eyebrow">YOUR RHYTHM</div><h2>Preparation progress</h2></div><span className="sample-tag sample-tag-soft">SAMPLE</span></div>
            <div className="progress-summary"><div className="progress-ring" aria-label="Sample preparation progress: 68 percent"><span>68<small>%</small></span></div><div><strong>Good momentum</strong><p>A little practice, often, adds up.</p><span className="subtle-note">Illustrative progress only</span></div></div>
            <div className="progress-track"><span style={{ width: "68%" }} /></div>
            <div className="progress-labels"><span>Weekly practice goal</span><strong>3 of 4 sessions</strong></div>
          </section>

          <section className="resume-card">
            <div className="resume-card-icon"><FileText size={18} aria-hidden="true" /></div>
            <div className="resume-card-copy"><div className="eyebrow">RESUME</div><h2>Make practice more relevant</h2><p>Add a resume locally to preview the resume-management flow. It stays in this browser session.</p><Link className="text-link" to="/resume">Open My Resume <ArrowRight size={15} aria-hidden="true" /></Link></div>
          </section>
        </aside>
      </div>
    </div>
  );
}
