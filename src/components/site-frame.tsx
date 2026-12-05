import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { homeFor } from "@/lib/auth";
import { site } from "@/lib/site";

const links = [
  ["Method", "/method"],
  ["Cadence", "/cadence"],
  ["Samples", "/samples"],
  ["Pricing", "/pricing"],
  ["Field notes", "/blog"],
  ["About", "/about"],
];

export function SiteFrame({
  productName,
  children,
  user,
}: {
  productName: string;
  children: React.ReactNode;
  user: { name: string; role: string } | null;
}) {
  return (
    <>
      <header className="wrap mast">
        <Link className="word" href="/">
          {productName}
          <small>Ink and paper green</small>
        </Link>
        <nav aria-label="Public">
          {links.map(([label, href]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
          <ThemeToggle />
          {user ? (
            <Link href={homeFor(user.role)}>Desk</Link>
          ) : (
            <Link href="/login">Sign in</Link>
          )}
        </nav>
      </header>
      <main id="main">{children}</main>
      <footer className="site-footer">
        <div className="wrap spread">
          <p>
            {productName} keeps a weekly brief for each project. Questions go to{" "}
            <a href={`mailto:${site.email}`}>{site.email}</a>.
          </p>
          <nav className="row" aria-label="Footer">
            <Link href="/contact">Contact</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <a href={site.github}>GitHub</a>
          </nav>
        </div>
      </footer>
    </>
  );
}
