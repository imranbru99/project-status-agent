import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import type { FrameUser } from "@/lib/auth";

const links = [
  ["/desk", "Today"],
  ["/desk/projects", "Projects"],
  ["/desk/milestones", "Milestones"],
  ["/desk/overdue", "Overdue"],
  ["/desk/notes", "Weekly notes"],
  ["/desk/reports", "Briefs"],
  ["/desk/notifications", "Notices"],
  ["/desk/profile", "Profile"],
];

export function DeskFrame({ user, productName, children }: { user: FrameUser; productName: string; children: React.ReactNode }) {
  return (
    <div className="shell">
      <aside className="side">
        <Link className="word" href="/desk">
          {productName}
          <small>Reading desk</small>
        </Link>
        <nav aria-label="Desk">
          {links.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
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
