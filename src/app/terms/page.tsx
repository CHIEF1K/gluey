import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return <article className="wrap page-space info-page">
    <div className="page-intro">
      <h1>Terms of use</h1>
      <p>Last updated <time dateTime="2026-12-03">3 December 2026</time></p>
    </div>

    <section>
      <h2>Fixtures and playback</h2>
      <p>Gluey Sports lists sports fixtures and opens third-party players when a stream is available. Fixtures, channels, and sources can change. Providers control playback, advertising, and any regional restrictions. Check the fixture listing for the latest information.</p>
    </section>
    <section>
      <h2>Community conduct</h2>
      <p>Use match chat respectfully. Do not post threats, harassment, spam, impersonation, or other people’s private information. We may remove posts or restrict access to protect the community. Use stream reports for genuine playback issues.</p>
    </section>
    <section>
      <h2>Third-party content</h2>
      <p>Team marks and broadcasts belong to their respective rights holders. When you use an embedded player or leave Gluey Sports, the provider’s terms may also apply. If you have a content or rights concern, include the page URL and the relevant details when you <Link href="/contact">contact us</Link>.</p>
    </section>
    <section>
      <h2>Privacy</h2>
      <p>Read the <Link href="/privacy">Privacy Policy</Link> for how the site handles preferences, match chat, and reports.</p>
    </section>
  </article>;
}
