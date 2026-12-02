import Link from "next/link";
import { BrandMark, Icon } from "./icons";
import { FixtureSearch } from "./fixture-search";
import { Nav } from "./nav";
import { ThemeToggle } from "./theme-toggle";

function Brand() {
  return <Link href="/" className="brand" aria-label="Gluey Sports home">
    <BrandMark /><span>Gluey<span className="brand-sports">Sports</span></span>
  </Link>;
}

export function Header() {
  return <header className="site-header">
    <div className="wrap header-inner">
      <Brand />
      <Nav />
      <div className="header-actions"><FixtureSearch /><ThemeToggle /></div>
    </div>
  </header>;
}

export function Footer() {
  return <footer className="site-footer">
    <div className="wrap footer-inner">
      <Brand />
      <p>Schedule and streams powered by <a href="https://sportsbite.org/">SportsBite <Icon name="diagonal" width="13" height="13" /></a></p>
    </div>
  </footer>;
}
