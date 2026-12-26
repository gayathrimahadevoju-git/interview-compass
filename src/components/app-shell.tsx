
import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  BookOpenCheck,
  ChartNoAxesCombined,
  ChevronDown,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Settings2,
  Sparkles,
} from "lucide-react";

const navigation = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard },
  { label: "My Resume", to: "/resume", icon: FileText },
  { label: "Start Interview", to: "/start-interview", icon: Sparkles },
  { label: "Interview History", to: "/history", icon: ClipboardList },
  { label: "Performance", to: "/performance", icon: ChartNoAxesCombined },
  { label: "Settings", to: "/settings", icon: Settings2 },
] as const;

function NavItems({ pathname }: { pathname: string }) {
  return (
    <>
      {navigation.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.to;
        return (
          <Link
            key={item.label}
            to={item.to}
            className={active ? "nav-link nav-link-active" : "nav-link"}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={16} strokeWidth={1.7} aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (router) => router.location.pathname });
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const currentPage = navigation.find((item) => item.to === pathname);

  // Authentication and interview room use their own standalone layouts.
  if (pathname === "/interview-room" || pathname === "/auth") {
    return <>{children}</>;
  }

  return (
    <div className="app-frame">
      <aside className="sidebar" aria-label="Main navigation">
        <Link to="/" className="brand" aria-label="AI Interviewer dashboard">
          <span className="brand-mark" aria-hidden="true">AI</span>
          <span>
            <span className="brand-name">AI Interviewer</span>
            <span className="brand-subtitle">CAREER PRACTICE STUDIO</span>
          </span>
        </Link>

        <div className="nav-section-label">YOUR WORKSPACE</div>
        <nav className="main-nav" aria-label="Workspace pages">
          <NavItems pathname={pathname} />
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="sidebar-tip-label"><BookOpenCheck size={14} aria-hidden="true" /> A NOTE TO KEEP</div>
            <p>Great interviews begin with a little room to think.</p>
          </div>
          <p className="sidebar-footnote">A frontend preview for thoughtful interview practice.</p>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <Link to="/" className="mobile-brand" aria-label="AI Interviewer home">
            <span className="brand-mark" aria-hidden="true">AI</span>
            <span>AI Interviewer</span>
          </Link>
          <div className="topbar-left">
            <span className="topbar-kicker">PRACTICE STUDIO</span>
            <span className="topbar-divider" aria-hidden="true" />
            <span className="topbar-section">{currentPage?.label ?? "Interview preview"}</span>
          </div>
          <div className="topbar-right">
            <span className="prototype-badge">Prototype · sample data</span>
            <div className="popover-wrap">
              <button
                type="button"
                className="icon-button"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                onClick={() => setNotificationsOpen((open) => !open)}
              >
                <Bell size={17} strokeWidth={1.7} aria-hidden="true" />
                <span className="notification-dot" aria-hidden="true" />
              </button>
              {notificationsOpen && (
                <div className="notification-panel" role="status">
                  <strong>You’re all caught up</strong>
                  <p>This notification area is a visual preview. There are no live alerts.</p>
                </div>
              )}
            </div>
            <div className="popover-wrap">
              <button
                type="button"
                className="profile-button"
                aria-label="Sample candidate profile"
                aria-expanded={profileOpen}
                onClick={() => setProfileOpen((open) => !open)}
              >
                <span className="profile-avatar" aria-hidden="true">SC</span>
                <span><span className="profile-name">Sample candidate</span><span className="profile-meta">Preview profile</span></span>
                <ChevronDown className="profile-chevron" size={13} aria-hidden="true" />
              </button>
              {profileOpen && (
                <div className="profile-menu" role="menu">
                  <strong>Sample candidate</strong>
                  <p>Profile details are illustrative and aren’t connected to an account.</p>
                  <Link role="menuitem" to="/settings" className="profile-menu-link" onClick={() => setProfileOpen(false)}>Open settings</Link>
                </div>
              )}
            </div>
          </div>
        </header>

        <nav className="mobile-nav" aria-label="Workspace pages">
          <NavItems pathname={pathname} />
        </nav>

        <main className="app-content" id="main-content">{children}</main>
        <footer className="app-footer"><span>AI Interviewer · frontend prototype</span><span>No AI, camera, microphone, or cloud services are connected.</span></footer>
      </div>
    </div>
  );
}
