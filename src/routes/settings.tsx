import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, Check, ChevronRight, CircleHelp, LockKeyhole, Mail, ShieldCheck, UserRound } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [
    { title: "Settings | AI Interviewer" },
    { name: "description", content: "Preview account and practice preferences. Changes are local and not saved." },
    { property: "og:title", content: "Settings | AI Interviewer" },
    { property: "og:description", content: "A sample settings page for the AI Interviewer prototype." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: SettingsPage,
});

function SettingsPage() {
  const [reminders, setReminders] = useState(false);
  const [tips, setTips] = useState(true);
  return (
    <div className="page-stack">
      <header className="page-intro"><div><div className="eyebrow">YOUR SPACE, YOUR WAY</div><h1>Settings</h1><p>Preview profile and preference controls. Nothing is connected to an account, and changes are not saved.</p></div><span className="sample-tag sample-tag-soft">PREVIEW SETTINGS</span></header>
      <div className="sample-notice" role="note"><span className="sample-notice-mark">i</span><span><strong>Local preview only.</strong> Toggles below change for this page session; no preferences are stored.</span></div>
      <div className="settings-layout">
        <div className="settings-sections">
          <section className="surface-card settings-card"><div className="settings-section-heading"><span className="settings-icon"><UserRound size={17} /></span><div><div className="eyebrow">PROFILE</div><h2>Candidate details</h2></div><span className="sample-tag sample-tag-soft">SAMPLE</span></div><div className="profile-preview"><div className="profile-avatar profile-avatar-large">SC</div><div><strong>Sample candidate</strong><span>Preview profile · not an account</span></div></div><div className="setting-row"><div><strong>Email address</strong><span>No email connected in this prototype.</span></div><Mail size={16} /></div><button type="button" className="button button-muted" disabled>Editing unavailable in preview</button></section>
          <section className="surface-card settings-card"><div className="settings-section-heading"><span className="settings-icon"><Bell size={17} /></span><div><div className="eyebrow">PREFERENCES</div><h2>Practice reminders</h2></div></div><SettingToggle label="Weekly practice reminder" description="Preview a gentle reminder preference." checked={reminders} onChange={() => setReminders((value) => !value)} /><SettingToggle label="Interview preparation tips" description="Preview occasional practice tips." checked={tips} onChange={() => setTips((value) => !value)} /><div className="local-state-note"><Check size={14} /> Preview state only · not saved</div></section>
          <section className="surface-card settings-card"><div className="settings-section-heading"><span className="settings-icon"><ShieldCheck size={17} /></span><div><div className="eyebrow">PRIVACY &amp; SECURITY</div><h2>Your data in this preview</h2></div></div><div className="setting-row"><div><strong>Resume file</strong><span>Only held in the current browser session after selection.</span></div><LockKeyhole size={16} /></div><div className="setting-row"><div><strong>AI services</strong><span>No external AI or speech providers are connected.</span></div><LockKeyhole size={16} /></div><div className="setting-row"><div><strong>Camera &amp; microphone</strong><span>This preview does not request device access.</span></div><LockKeyhole size={16} /></div></section>
        </div>
        <aside className="settings-help surface-card"><span className="summary-icon"><CircleHelp size={17} /></span><div className="eyebrow">NEED A HAND?</div><h2>Everything here is a preview.</h2><p>Account management, saved preferences, notifications, and cloud storage are not connected yet.</p><Link className="text-link" to="/resume">Review resume preview <ChevronRight size={14} /></Link></aside>
      </div>
    </div>
  );
}

function SettingToggle({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: () => void }) {
  return <div className="setting-row"><div><strong>{label}</strong><span>{description}</span></div><button type="button" role="switch" aria-checked={checked} aria-label={label} className={checked ? "toggle-switch toggle-switch-on" : "toggle-switch"} onClick={onChange}><span /></button></div>;
}