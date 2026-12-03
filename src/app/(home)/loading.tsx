import "./home.css";

export default function HomeLoading() {
  return <div className="home-page" role="status">
    <span className="sr-only">Loading fixtures</span>
    <div className="skeleton home-loading-hero" aria-hidden="true" />
    <div className="wrap" aria-hidden="true">
      <div className="skeleton skeleton-heading" />
      <div className="home-event-row">
        {[1, 2, 3, 4, 5].map((card) => <div key={card} className="skeleton home-loading-card" />)}
      </div>
    </div>
  </div>;
}
