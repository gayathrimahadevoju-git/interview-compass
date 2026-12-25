import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ChartNoAxesCombined, MessageCircle, Target, TrendingUp } from "lucide-react";

const sessions = [
  { label: "APR 22", score: 61 },
  { label: "APR 29", score: 68 },
  { label: "MAY 06", score: 72 },
  { label: "MAY 12", score: 82 },
  { label: "MAY 15", score: 79 },
  { label: "MAY 18", score: 86 },
];

export const Route = createFileRoute("/performance")({
  head: () => ({ meta: [
    { title: "Performance | AI Interviewer" },
    { name: "description", content: "Illustrative sample performance trends and dimensions." },
    { property: "og:title", content: "Performance | AI Interviewer" },
    { property: "og:description", content: "A sample performance dashboard in the AI Interviewer prototype." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: PerformancePage,
});

function PerformancePage() {
  return (
    <div className="page-stack">
      <header className="page-intro"><div><div className="eyebrow">PROGRESS OVER PERFECTION</div><h1>Performance</h1><p>Explore an example of how practice insights could be presented. No interview scoring or AI evaluation is active.</p></div><span className="sample-tag sample-tag-soft">SAMPLE INSIGHTS</span></header>
      <div className="sample-notice" role="note"><span className="sample-notice-mark">i</span><span><strong>Illustrative trends.</strong> Every score and trend on this page is sample data and is not calculated from a real session.</span><span className="sample-tag">SAMPLE DATA</span></div>
      <section className="performance-overview"><article className="surface-card performance-score"><div className="performance-score-top"><div><div className="eyebrow">OVERALL PRACTICE SCORE</div><h2>Room to grow, progress to celebrate.</h2></div><span className="summary-icon"><ChartNoAxesCombined size={17} /></span></div><div className="score-display"><strong>82</strong><span>/100</span><span className="score-gain"><TrendingUp size={14} /> +14% sample change</span></div><div className="meter-track"><span style={{ width: "82%" }} /></div><div className="score-scale"><span>Example average across sample sessions</span><span>82%</span></div></article><article className="surface-card practice-goal"><span className="summary-icon"><Target size={17} /></span><div className="eyebrow">PRACTICE CONSISTENCY</div><h2>Small steps count.</h2><p>An example weekly goal display. These numbers do not represent actual activity.</p><div className="goal-days" aria-label="Sample practice activity"><span className="goal-day goal-day-filled">M</span><span className="goal-day goal-day-filled">T</span><span className="goal-day">W</span><span className="goal-day goal-day-filled">T</span><span className="goal-day">F</span><span className="goal-day">S</span><span className="goal-day">S</span></div><div className="goal-caption">3 of 4 sample practices this week</div></article></section>
      <section className="surface-card trend-card"><div className="card-heading-row"><div><div className="eyebrow">OVER TIME</div><h2>Practice score trend</h2></div><span className="chart-legend"><i /> Sample score</span></div><div className="trend-chart" role="img" aria-label="Sample scores rise from 61 to 86 across six fictional sessions">{sessions.map((item) => <div className="chart-column" key={item.label}><span className="chart-value">{item.score}</span><div className="chart-track"><span style={{ height: `${item.score}%` }} /></div><small>{item.label}</small></div>)}</div><div className="chart-disclaimer">Illustrative only · no real performance data is collected</div></section>
      <section className="performance-dimensions"><article className="surface-card dimension-card"><span className="summary-icon"><Target size={17} /></span><div className="eyebrow">ANSWER RELEVANCE</div><strong>84<span>/100</span></strong><div className="meter-track"><span style={{ width: "84%" }} /></div><p>Sample dimension · not evaluated</p></article><article className="surface-card dimension-card"><span className="summary-icon"><MessageCircle size={17} /></span><div className="eyebrow">COMMUNICATION</div><strong>78<span>/100</span></strong><div className="meter-track"><span style={{ width: "78%" }} /></div><p>Sample dimension · not evaluated</p></article><article className="surface-card dimension-card"><span className="summary-icon"><ChartNoAxesCombined size={17} /></span><div className="eyebrow">TECHNICAL KNOWLEDGE</div><strong>83<span>/100</span></strong><div className="meter-track"><span style={{ width: "83%" }} /></div><p>Sample dimension · not evaluated</p></article></section>
      <div className="page-actions"><span className="subtle-note">All insights are examples until evaluation is connected.</span><Link className="text-link" to="/report">View sample report <ArrowRight size={14} /></Link></div>
    </div>
  );
}