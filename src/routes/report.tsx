import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, CircleHelp, FileText, Lightbulb, MessageCircle, Target, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/report")({
  head: () => ({ meta: [
    { title: "Sample Interview Report | AI Interviewer" },
    { name: "description", content: "A fictional interview report example. No AI evaluation has taken place." },
    { property: "og:title", content: "Sample Interview Report | AI Interviewer" },
    { property: "og:description", content: "Illustrative report content for the AI Interviewer prototype." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ReportPage,
});

function ReportPage() {
  return (
    <div className="page-stack">
      <div className="report-back-row"><Link to="/history" className="text-link"><ArrowLeft size={14} /> Back to interview history</Link><span className="sample-tag">SAMPLE REPORT · FICTIONAL</span></div>
      <section className="report-hero"><div className="report-hero-copy"><div className="eyebrow eyebrow-on-dark">ILLUSTRATIVE SESSION · PYTHON DEVELOPER</div><h1>Sample interview report</h1><p>This fictional example shows how an interview summary could look. No candidate interview or AI evaluation took place.</p><div className="report-meta"><span>Fresher</span><i /> <span>Medium</span><i /> <span>30 min</span></div></div><div className="report-score-orb"><span>82</span><small>SAMPLE SCORE</small></div></section>
      <div className="sample-notice" role="note"><span className="sample-notice-mark">i</span><span><strong>Not a real assessment.</strong> All scores and feedback below are fictional sample content for interface preview only.</span></div>
      <section className="report-metrics"><article className="surface-card report-metric"><span className="summary-icon"><Target size={16} /></span><div className="eyebrow">TECHNICAL KNOWLEDGE</div><strong>84<span>/100</span></strong><div className="meter-track"><span style={{ width: "84%" }} /></div><small>Sample value · not evaluated</small></article><article className="surface-card report-metric"><span className="summary-icon"><Check size={16} /></span><div className="eyebrow">ANSWER RELEVANCE</div><strong>81<span>/100</span></strong><div className="meter-track"><span style={{ width: "81%" }} /></div><small>Sample value · not evaluated</small></article><article className="surface-card report-metric"><span className="summary-icon"><MessageCircle size={16} /></span><div className="eyebrow">COMMUNICATION CLARITY</div><strong>78<span>/100</span></strong><div className="meter-track"><span style={{ width: "78%" }} /></div><small>Sample value · not evaluated</small></article></section>
      <section className="report-insights"><article className="surface-card insight-card"><div className="insight-title"><span className="insight-icon insight-positive"><TrendingUp size={16} /></span><div><div className="eyebrow">SAMPLE OBSERVATION</div><h2>Strengths to build on</h2></div></div><ul><li>Example: answers are organized into clear steps.</li><li>Example: relevant terminology is used with confidence.</li><li>Example: response structure includes a concise conclusion.</li></ul></article><article className="surface-card insight-card"><div className="insight-title"><span className="insight-icon"><Lightbulb size={16} /></span><div><div className="eyebrow">SAMPLE OBSERVATION</div><h2>Areas to explore</h2></div></div><ul><li>Example: add a specific result to support each story.</li><li>Example: explain trade-offs before the final choice.</li><li>Example: pause briefly to structure longer answers.</li></ul></article></section>
      <section className="surface-card answer-example"><div className="answer-example-heading"><div><div className="eyebrow">ILLUSTRATIVE QUESTION &amp; ANSWER</div><h2>Sample response review</h2></div><span className="sample-tag sample-tag-soft">FICTIONAL CONTENT</span></div><div className="qa-block"><div className="qa-label"><CircleHelp size={15} /> SAMPLE QUESTION</div><p>“How would you approach investigating a slow-running data pipeline?”</p></div><div className="qa-block qa-answer"><div className="qa-label"><FileText size={15} /> SAMPLE CANDIDATE ANSWER</div><p>“I would first identify which stage is slowing down by checking timings and logs. Then I would inspect data volume, resource use, and recent changes before testing one improvement at a time.”</p></div><div className="sample-feedback"><Lightbulb size={15} /><p><strong>Example feedback:</strong> The response shows a sensible investigation sequence. In a real report, feedback would be grounded in the actual answer; this text is illustrative.</p></div></section>
      <section className="next-practice"><div><div className="eyebrow">A GENTLE NEXT STEP</div><h2>Keep your momentum going.</h2><p>Preview another setup when you’re ready. No interview will start.</p></div><Link className="button button-gold" to="/start-interview">Back to interview setup <ArrowRight size={15} /></Link></section>
    </div>
  );
}