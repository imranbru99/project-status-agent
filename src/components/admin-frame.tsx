import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import type { FrameUser } from "@/lib/auth";

export function AdminFrame({ user, productName, children }: { user: FrameUser; productName: string; children: React.ReactNode }) {
  return (
    <div className="shell">
      <aside className="side">
        <Link className="word" href="/admin">
          {productName}
          <small>Studio desk</small>
        </Link>
        <h2>Fold</h2>
        <nav aria-label="Projects">
          <Link href="/admin">Overview</Link>
          <Link href="/admin/projects">Projects</Link>
          <Link href="/admin/milestones">Milestones</Link>
          <Link href="/admin/overdue">Overdue</Link>
          <Link href="/admin/notes">Weekly notes</Link>
          <Link href="/admin/reports">Briefs</Link>
          <Link href="/admin/jobs">Jobs</Link>
        </nav>
        <h2>People</h2>
        <nav aria-label="People">
          <Link href="/admin/users">Accounts</Link>
          {user.canEditRoles ? <Link href="/admin/roles">Roles</Link> : null}
          <Link href="/admin/audit">Audit</Link>
          <Link href="/admin/notifications">Notices</Link>
          <Link href="/admin/messages">Messages</Link>
        </nav>
        <h2>Studio</h2>
        <nav aria-label="Studio">
          <Link href="/admin/blog">Field notes</Link>
          <Link href="/admin/testimonials">Testimonials</Link>
          <Link href="/admin/pricing">Pricing</Link>
          <Link href="/admin/media">Files</Link>
          <Link href="/admin/settings">Settings</Link>
          <Link href="/admin/account">Account</Link>
        </nav>
        <p className="meta" style={{ marginTop: "1.2rem" }}>
          {user.name}
          <br />
          {user.role}
        </p>
        <form action="/api/auth/logout" method="post">
          <button className="texty" type="submit">
            Sign out
          </button>
        </form>
        <ThemeToggle />
      </aside>
      <div className="main" id="main">
        {children}
      </div>
    </div>
  );
}
