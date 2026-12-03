import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { communityLinks } from "@/lib/community";
import "./contact.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Contact" };

const communityCopy = {
  discord: "Get stream alerts, talk matches with other fans, and ask the Gluey Sports team for help.",
  telegram: "Follow match alerts, stream updates, and announcements from Gluey Sports.",
};

export default function ContactPage() {
  const email = process.env.CONTACT_EMAIL?.trim();
  const contactEmail = email && /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email) ? email : null;

  return <article className="wrap page-space contact-page">
    <header className="contact-hero">
      <span className="contact-hero-icon"><Icon name="chat" width="24" height="24" /></span>
      <h1>Contact Gluey Sports</h1>
      <p>Ask for help, share feedback, or join the conversation.</p>
    </header>

    <section aria-labelledby="contact-community-title">
      <h2 id="contact-community-title">Our community</h2>
      <div className="contact-community-grid">
        {communityLinks.map(({ brand, label, href }) => <a className="contact-platform" data-platform={brand} key={brand} href={href}>
          <img src={`/community/${brand}.svg`} width="48" height="48" alt="" />
          <h3>{label}</h3>
          <p>{communityCopy[brand]}</p>
          <span className="contact-platform-link">Join {label} <Icon name="diagonal" width="17" height="17" /></span>
        </a>)}
      </div>
    </section>

    <section className="contact-help" aria-labelledby="contact-help-title">
      <h2 id="contact-help-title">Support</h2>
      <div className="contact-help-grid">
        <div>
          <Icon name="flag" />
          <h3>Report a stream</h3>
          <p>Open the match and use <strong>Report stream</strong> to tell us what happened.</p>
          <Link className="subtle-link" href="/schedule">Find a match <Icon name="arrow" width="16" height="16" /></Link>
        </div>
        <div>
          <Icon name="signal" />
          <h3>Check service status</h3>
          <p>See the latest server, match schedule, and Live TV listing checks.</p>
          <Link className="subtle-link" href="/status" prefetch={false}>View status <Icon name="arrow" width="16" height="16" /></Link>
        </div>
      </div>
      <p className="contact-private">{contactEmail ? <>
        For privacy requests or rights concerns, email <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
      </> : <>
        For privacy requests or rights concerns, ask a moderator on <a href={communityLinks[0].href}>Discord</a> how to contact the team privately.
      </>}</p>
    </section>
  </article>;
}
