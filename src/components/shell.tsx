import Link from "next/link";
import { communityLinks } from "@/lib/community";
import { FixtureSearch } from "./fixture-search";
import { Nav } from "./nav";
import { ThemeToggle } from "./theme-toggle";

function Brand() {
  return <Link href="/" className="brand">
    <img className="brand-mark" src="/icon.svg" width="36" height="36" alt="" />
    <span>Gluey <span className="brand-sports">Sports</span></span>
  </Link>;
}

export function Header() {
  return <header className="site-header">
    <div className="wrap header-inner">
      <Brand />
      <Nav />
      <div className="header-actions"><FixtureSearch /><ThemeToggle /></div>
      <nav className="community-nav" aria-label="Gluey Sports community">
        {communityLinks.map(({ label, brand, href }) => <a key={label}
          href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
          <img className={`community-logo community-logo-${brand}`} src={`/community/${brand}.svg`}
            width="30" height="30" alt="" />
          <span className="community-label">{label}</span>
        </a>)}
      </nav>
    </div>
  </header>;
}

export function Footer() {
  return <footer className="site-footer">
    <div className="wrap footer-inner">
      <Brand />
      <nav className="footer-nav" aria-label="Site information">
        <Link href="/privacy">Privacy Policy</Link>
        <Link href="/terms">Terms</Link>
        <Link href="/contact">Contact</Link>
        <Link href="/status" prefetch={false}>Status</Link>
      </nav>
    </div>
  </footer>;
}
