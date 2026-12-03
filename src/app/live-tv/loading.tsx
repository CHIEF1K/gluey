import "./live-tv.css";

export default function LiveTvLoading() {
  return <div className="wrap page-space" role="status">
    <span className="sr-only">Loading live TV channels</span>
    <div className="skeleton skeleton-heading" aria-hidden="true" />
    <div className="tv-channel-grid" aria-hidden="true">
      {[1, 2, 3, 4].map((item) => <div key={item} className="skeleton tv-channel-skeleton" />)}
    </div>
  </div>;
}
