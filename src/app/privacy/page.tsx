import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return <article className="wrap page-space info-page">
    <div className="page-intro">
      <h1>Privacy Policy</h1>
      <p>Last updated <time dateTime="2026-12-03">3 December 2026</time></p>
    </div>

    <section>
      <h2>Site preferences</h2>
      <p>Gluey Sports stores your theme, whether you’ve seen the welcome banner, and your guest chat name in your browser. You can clear these preferences in your browser’s site settings.</p>
    </section>
    <section>
      <h2>Match chat and stream reports</h2>
      <p>Match chat uses a random guest cookie that expires after 24 hours. Your display name and messages are visible to other viewers in the same match room. Messages stop appearing after 24 hours. Expired records are removed during periodic cleanup when chat receives new posts.</p>
      <p>If you report a stream, we store the match, selected server, reason, report count, and time of the report to help investigate playback issues.</p>
    </section>
    <section>
      <h2>External providers</h2>
      <p>Channel artwork and embedded players may connect your browser to third-party services. These services may receive your IP address and browser information and may use their own cookies or advertising. Discord and Telegram apply their own privacy policies when you follow our community links or contact us there.</p>
      <p>When advertising is enabled, match pages may load a display banner from Adsterra before playback. Adsterra and its advertising partners may process browser information and use their own cookies. See <a href="https://adsterra.com/privacy-policy/">Adsterra’s Privacy Policy</a>.</p>
    </section>
    <section>
      <h2>Privacy questions and requests</h2>
      <p>Use the <Link href="/contact">Contact page</Link> to ask a privacy question or request access to, correction of, or deletion of personal information. Keep sensitive details out of public community channels.</p>
    </section>
  </article>;
}
