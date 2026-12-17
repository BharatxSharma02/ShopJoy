
import { useState } from "react";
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

  const [selectedSubcategory, setSelectedSubcategory] =
    useState<string | null>(null);

  if (!category) return null;

  return (
    <section
      className="category-journey"
      aria-labelledby="category-journey-title"
    >
      <div className="category-journey-topline">
        <span>SHOPJOY COLLECTIONS / DISCOVER</span>
        <button type="button" onClick={onClose} aria-label="Close category">
          CLOSE ×
        </button>
      </div>

      <div className="category-journey-heading">
        <span className="category-journey-eyebrow">
          A WORLD OF DISCOVERY
        </span>
        <h2 id="category-journey-title">{category.title}</h2>
        <p>{category.description}</p>
      </div>

      <div className="category-journey-subcategories">
        {category.subcategories.map((subcategory, index) => (
          <button
            type="button"
            className="category-journey-item"
            key={subcategory}
            aria-pressed={selectedSubcategory === subcategory}
            onClick={() => setSelectedSubcategory(subcategory)}
          >
            <span>{String(index + 1).padStart(2, "0")}</span>
            <strong>{subcategory}</strong>
            <span aria-hidden="true">↗</span>
          </button>
        ))}
      </div>

      <div className="category-journey-empty" aria-live="polite">
        <span>
          {selectedSubcategory
            ? "SELECTED COLLECTION"
            : "THE COLLECTION IS TAKING SHAPE"}
        </span>

        <h3>
          {selectedSubcategory
            ? selectedSubcategory
            : "Something extraordinary is coming."}
        </h3>

        <p>
          {selectedSubcategory
            ? `We're preparing the ${selectedSubcategory} collection. Genuine products and verified details will appear here as the catalogue grows.`
            : "We're preparing this collection. Genuine products and verified details will appear here as the catalogue grows."}
        </p>
      </div>
    </section>
  );
}
