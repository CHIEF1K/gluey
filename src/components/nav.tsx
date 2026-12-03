"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./icons";

const links = [
  { href: "/", title: "Home", icon: "home" },
  { href: "/schedule", title: "Schedule", icon: "calendar" },
  { href: "/live-tv", title: "Live TV", icon: "tv" },
] as const;

export function Nav() {
  const path = usePathname();
  return <nav aria-label="Main navigation" className="main-nav">
    {links.map(({ href, title, icon }) => <Link key={href} href={href} prefetch={false} aria-current={path === href ? "page" : undefined}>
      <Icon name={icon} width="16" height="16" /> {title}
    </Link>)}
  </nav>;
}
