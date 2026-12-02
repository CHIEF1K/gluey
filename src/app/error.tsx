"use client";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return <div className="wrap page-space">
    <div className="page-intro"><h1>Something went wrong</h1><p>Try loading the page again.</p></div>
    <button type="button" className="button" onClick={retry}>Try again</button>
  </div>;
}
