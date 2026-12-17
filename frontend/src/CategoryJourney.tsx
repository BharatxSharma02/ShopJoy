
import { categoryJourneys } from "./data/categoryJourneys";
import "./CategoryJourney.css";

type CategoryJourneyProps = {
  categoryId: string;
  onClose: () => void;
};

export default function CategoryJourney({
  categoryId,
  onClose,
}: CategoryJourneyProps) {
  const category = categoryJourneys.find(
    (item) => item.id === categoryId
  );

  if (!category) return null;

  return (
    <section className="category-journey" aria-labelledby="category-journey-title">
      <div className="category-journey-topline">
        <span>SHOPJOY COLLECTIONS / DISCOVER</span>
        <button type="button" onClick={onClose} aria-label="Close category">
          CLOSE ×
        </button>
      </div>

      <div className="category-journey-heading">
        <span className="category-journey-eyebrow">A WORLD OF DISCOVERY</span>
        <h2 id="category-journey-title">{category.title}</h2>
        <p>{category.description}</p>
      </div>

      <div className="category-journey-subcategories">
        {category.subcategories.map((subcategory, index) => (
          <div className="category-journey-item" key={subcategory}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <strong>{subcategory}</strong>
            <span aria-hidden="true">↗</span>
          </div>
        ))}
      </div>

      <div className="category-journey-empty">
        <span>THE COLLECTION IS TAKING SHAPE</span>
        <h3>Something extraordinary is coming.</h3>
        <p>
          We're preparing this collection. Genuine products and verified
          details will appear here as the catalogue grows.
        </p>
      </div>
    </section>
  );
}
