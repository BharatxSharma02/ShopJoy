
import "./MuseumEntrance.css";

type MuseumEntranceProps = {
  onExplore?: () => void;
};

export default function MuseumEntrance({
  onExplore,
}: MuseumEntranceProps) {
  const handleExplore = () => {
    if (onExplore) {
      onExplore();
      return;
    }

    document.getElementById("museum-discovery")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <section className="museum-entrance" aria-labelledby="museum-title">
      <div className="museum-atmosphere" aria-hidden="true">
        <div className="museum-glow museum-glow-one" />
        <div className="museum-glow museum-glow-two" />
        <div className="museum-grain" />
        <div className="museum-floor-grid" />
      </div>

      <div className="museum-topline">
        <span className="museum-edition">
          THE GLOBAL MUSEUM OF DISCOVERY
        </span>

        <span className="museum-edition-number">
          EST. WITH IMAGINATION · 001
        </span>
      </div>

      <div className="museum-content">
        <div className="museum-copy">
          <span className="museum-kicker">
            <span className="museum-kicker-line" />
            A WORLD BEYOND SHOPPING
          </span>

          <h1 id="museum-title">
            Enter a world
            <br />
            of <em>wonder.</em>
          </h1>

          <p className="museum-description">
            Discover extraordinary objects, timeless traditions,
            remarkable craftsmanship and the beauty of things
            worth finding.
          </p>

          <button
            className="museum-explore-button"
            type="button"
            onClick={handleExplore}
          >
            <span>Explore the collection</span>
            <span className="museum-button-arrow" aria-hidden="true">
              ↗
            </span>
          </button>

          <div className="museum-copy-footer">
            <span>ART · CULTURE · DESIGN · DISCOVERY</span>
          </div>
        </div>

        <div
          className="museum-architecture"
          aria-label="A cinematic architectural museum entrance"
          role="img"
        >
          <div className="museum-orbit museum-orbit-back" />

          <div className="museum-portal-shadow">
            <div className="museum-portal-outer">
              <div className="museum-portal-gold">
                <div className="museum-portal-inner">
                  <div className="museum-doorway">
                    <div className="museum-door-light" />
                    <div className="museum-door-left" />
                    <div className="museum-door-right" />

                    <div className="museum-door-center">
                      <span>JOY</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="museum-column museum-column-left">
            <span className="museum-column-detail" />
          </div>

          <div className="museum-column museum-column-right">
            <span className="museum-column-detail" />
          </div>

          <div className="museum-capital museum-capital-left" />
          <div className="museum-capital museum-capital-right" />

          <div className="museum-platform museum-platform-one" />
          <div className="museum-platform museum-platform-two" />
          <div className="museum-platform museum-platform-three" />

          <div className="museum-floating-label museum-label-top">
            <span>01 / 15</span>
            <span>DISCOVER</span>
          </div>

          <div className="museum-floating-label museum-label-bottom">
            <span>THE ART OF FINDING</span>
            <span>SHOPJOY</span>
          </div>

          <div className="museum-orbit museum-orbit-front" />
        </div>
      </div>

      <div className="museum-bottomline">
        <span>NOT JUST A STORE. A WORLD TO EXPLORE.</span>

        <span className="museum-scroll-indicator">
          SCROLL TO DISCOVER <span aria-hidden="true">↓</span>
        </span>
      </div>
    </section>
  );
}
