
import "./MuseumDiscovery.css";

export type MuseumCategory = {
  id: string;
  number: string;
  name: string;
  subtitle: string;
  description: string;
  symbol: string;
  accent: string;
  products: string;
  image: string;
  imageAlt: string;
};

const museumCategories: MuseumCategory[] = [
  {
    id: "art-house",
    number: "01",
    name: "The Art House",
    subtitle: "ART · EXPRESSION · CREATIVITY",
    description: "Discover art, original creations and objects shaped by imagination.",
    symbol: "✳",
    accent: "art",
    products: "Art & Collectibles",
    image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=1000&q=85",
    imageAlt: "Fine art displayed in a gallery",
  },
  {
    id: "heritage-traditions",
    number: "02",
    name: "Heritage & Traditions",
    subtitle: "CULTURE · CRAFT · LEGACY",
    description: "Explore traditions, regional craftsmanship and cultural treasures.",
    symbol: "❋",
    accent: "heritage",
    products: "Crafts & Heritage",
    image: "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=1000&q=85",
    imageAlt: "Traditional handcrafted artwork",
  },
  {
    id: "style-atelier",
    number: "03",
    name: "The Style Atelier",
    subtitle: "FASHION · FORM · IDENTITY",
    description: "A curated world of clothing, footwear, jewellery and personal style.",
    symbol: "◇",
    accent: "style",
    products: "Fashion & Accessories",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1000&q=85",
    imageAlt: "Fashion editorial clothing collection",
  },
  {
    id: "future-lab",
    number: "04",
    name: "The Future Lab",
    subtitle: "TECHNOLOGY · INNOVATION",
    description: "Explore the devices, technology and ideas shaping tomorrow.",
    symbol: "⌘",
    accent: "future",
    products: "Electronics & Technology",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1000&q=85",
    imageAlt: "Modern technology and electronic components",
  },
  {
    id: "living-gallery",
    number: "05",
    name: "Living Gallery",
    subtitle: "HOME · DESIGN · LIVING",
    description: "Beautiful objects and thoughtful essentials for every space.",
    symbol: "⌂",
    accent: "living",
    products: "Home & Living",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1000&q=85",
    imageAlt: "Elegant contemporary interior design",
  },
  {
    id: "beauty-ritual",
    number: "06",
    name: "The Beauty Ritual",
    subtitle: "BEAUTY · CARE · WELLNESS",
    description: "Discover beauty, grooming, skincare and personal care essentials.",
    symbol: "✧",
    accent: "beauty",
    products: "Beauty & Personal Care",
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1000&q=85",
    imageAlt: "Beauty and personal care collection",
  },
  {
    id: "motion-adventure",
    number: "07",
    name: "Motion & Adventure",
    subtitle: "SPORT · FITNESS · OUTDOORS",
    description: "For movement, exploration, training and life beyond the ordinary.",
    symbol: "↗",
    accent: "motion",
    products: "Sports & Adventure",
    image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1000&q=85",
    imageAlt: "Athlete training in a fitness environment",
  },
  {
    id: "knowledge-library",
    number: "08",
    name: "The Knowledge Library",
    subtitle: "BOOKS · LEARNING · IDEAS",
    description: "A world of books, music, stationery and creative learning.",
    symbol: "⌘",
    accent: "knowledge",
    products: "Books & Education",
    image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1000&q=85",
    imageAlt: "A beautiful library filled with books",
  },
  {
    id: "little-wonders",
    number: "09",
    name: "Little Wonders",
    subtitle: "CHILDHOOD · PLAY · DISCOVERY",
    description: "Thoughtful discoveries for babies, children, play and learning.",
    symbol: "✿",
    accent: "little",
    products: "Kids & Toys",
    image: "https://images.unsplash.com/photo-1503919005314-30d93d07d823?w=1000&q=85",
    imageAlt: "Children's toys and playful objects",
  },
  {
    id: "gourmet-collection",
    number: "10",
    name: "The Gourmet Collection",
    subtitle: "FOOD · FLAVOUR · CULTURE",
    description: "Explore specialty foods, gourmet ingredients and kitchen essentials.",
    symbol: "❖",
    accent: "gourmet",
    products: "Food & Gourmet",
    image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1000&q=85",
    imageAlt: "Freshly prepared gourmet food",
  },
  {
    id: "pet-society",
    number: "11",
    name: "The Pet Society",
    subtitle: "PETS · CARE · COMPANIONSHIP",
    description: "Discover products for the animals who make life more joyful.",
    symbol: "♡",
    accent: "pet",
    products: "Pet Supplies",
    image: "https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=1000&q=85",
    imageAlt: "A dog enjoying time outdoors",
  },
  {
    id: "automotive-studio",
    number: "12",
    name: "The Automotive Studio",
    subtitle: "MACHINES · MOVEMENT · DESIGN",
    description: "Explore vehicle accessories, travel essentials and car care.",
    symbol: "◈",
    accent: "automotive",
    products: "Automotive",
    image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1000&q=85",
    imageAlt: "Automotive design and performance car",
  },
  {
    id: "makers-workshop",
    number: "13",
    name: "The Maker's Workshop",
    subtitle: "TOOLS · BUILD · CREATE",
    description: "Equipment and supplies for makers, builders and problem solvers.",
    symbol: "⚒",
    accent: "makers",
    products: "Tools & Hardware",
    image: "https://images.unsplash.com/photo-1581147036324-c1c5a9a1a3e0?w=1000&q=85",
    imageAlt: "Workshop tools and equipment",
  },
  {
    id: "nature-outdoors",
    number: "14",
    name: "Nature & Outdoors",
    subtitle: "NATURE · GARDEN · SUSTAINABILITY",
    description: "Bring nature closer with gardening and outdoor living discoveries.",
    symbol: "❧",
    accent: "nature",
    products: "Garden & Outdoors",
    image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1000&q=85",
    imageAlt: "Lush green garden and plants",
  },
  {
    id: "collectors-vault",
    number: "15",
    name: "The Collector's Vault",
    subtitle: "RARE · UNIQUE · EXTRAORDINARY",
    description: "Find special objects, hobbies, memorabilia and unusual discoveries.",
    symbol: "✦",
    accent: "collectors",
    products: "Collectibles & Hobbies",
    image: "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=1000&q=85",
    imageAlt: "Distinctive collectible artwork",
  },
];

type MuseumDiscoveryProps = {
  onSelectCategory?: (category: MuseumCategory) => void;
};

export default function MuseumDiscovery({
  onSelectCategory,
}: MuseumDiscoveryProps) {
  const handleCategoryClick = (category: MuseumCategory) => {
    if (onSelectCategory) {
      onSelectCategory(category);
      return;
    }

    window.dispatchEvent(
      new CustomEvent("shopjoy:category-selected", {
        detail: {
          categoryId: category.id,
          categoryName: category.name,
          productGroup: category.products,
        },
      })
    );
  };

  return (
    <section
      className="museum-discovery"
      id="museum-discovery"
      aria-labelledby="museum-discovery-title"
    >
      <div className="museum-discovery-header">
        <div className="museum-discovery-heading">
          <span className="museum-discovery-eyebrow">
            THE WORLDS WITHIN SHOPJOY
          </span>

          <h2 id="museum-discovery-title">
            Explore the
            <br />
            <em>extraordinary.</em>
          </h2>

          <p>
            Fifteen curated worlds. Countless discoveries.
            One destination for everything worth finding.
          </p>
        </div>

        <div className="museum-discovery-index">
          <span className="museum-index-number">15</span>
          <span>CURATED WORLDS</span>
        </div>
      </div>

      <div className="museum-category-intro">
        <span>THE COLLECTION</span>
        <span>SELECT A WORLD TO EXPLORE ↗</span>
      </div>

      <div className="museum-category-grid">
        {museumCategories.map((category) => (
          <button
            className={`museum-category-card museum-category-${category.accent}`}
            key={category.id}
            type="button"
            onClick={() => handleCategoryClick(category)}
            aria-label={`Explore ${category.name}: ${category.products}`}
          >
            <img
              className="museum-card-image"
              src={category.image}
              alt={category.imageAlt}
              loading="lazy"
              decoding="async"
            />

            <span className="museum-card-image-overlay" aria-hidden="true" />

            <span className="museum-card-number">
              {category.number}
            </span>

            <span className="museum-card-art" aria-hidden="true">
              <span className="museum-card-orbit" />
              <span className="museum-card-symbol">
                {category.symbol}
              </span>
              <span className="museum-card-art-line" />
            </span>

            <span className="museum-card-content">
              <span className="museum-card-subtitle">
                {category.subtitle}
              </span>

              <span className="museum-card-title">
                {category.name}
              </span>

              <span className="museum-card-description">
                {category.description}
              </span>

              <span className="museum-card-footer">
                <span>{category.products}</span>
                <span className="museum-card-arrow" aria-hidden="true">
                  ↗
                </span>
              </span>
            </span>
          </button>
        ))}
      </div>

      <div className="museum-discovery-footer">
        <span>15 WORLDS. INFINITE POSSIBILITIES.</span>
        <span>DISCOVER YOUR NEXT FAVOURITE.</span>
      </div>
    </section>
  );
}
