
export type CategoryJourney = {
  id: string;
  title: string;
  description: string;
  subcategories: string[];
};

export const categoryJourneys: CategoryJourney[] = [
  {
    id: "art-house",
    title: "Art House",
    description: "Discover objects shaped by imagination, artistic expression and creative vision.",
    subcategories: ["Paintings", "Sculptures", "Wall Art", "Art Prints", "Handcrafted Decor"],
  },
  {
    id: "heritage",
    title: "Heritage",
    description: "Explore timeless traditions, cultural artistry and craftsmanship.",
    subcategories: ["Traditional Crafts", "Handloom", "Ethnic Decor", "Cultural Accessories", "Heritage Gifts"],
  },
  {
    id: "style",
    title: "Style",
    description: "A curated world of personal expression, fashion and everyday elegance.",
    subcategories: ["Men's Fashion", "Women's Fashion", "Footwear", "Bags", "Watches", "Accessories"],
  },
  {
    id: "future-lab",
    title: "Future Lab",
    description: "Explore thoughtful technology and innovations for modern living.",
    subcategories: ["Smart Devices", "Mobile Accessories", "Computers", "Audio", "Gaming", "Gadgets"],
  },
  {
    id: "living-gallery",
    title: "Living Gallery",
    description: "Bring considered design and comfort into every corner of your space.",
    subcategories: ["Furniture", "Lighting", "Home Decor", "Kitchen", "Bedding", "Storage"],
  },
  {
    id: "beauty-ritual",
    title: "Beauty Ritual",
    description: "Discover everyday essentials for personal care and self-expression.",
    subcategories: ["Skincare", "Haircare", "Makeup", "Fragrances", "Personal Care"],
  },
  {
    id: "motion",
    title: "Motion",
    description: "Gear and essentials for movement, sport and active living.",
    subcategories: ["Fitness", "Sportswear", "Outdoor Gear", "Yoga", "Cycling", "Sports Accessories"],
  },
  {
    id: "knowledge-library",
    title: "Knowledge Library",
    description: "Ideas, stories and tools that inspire learning and discovery.",
    subcategories: ["Books", "Stationery", "Art Supplies", "Educational Tools", "Office Essentials"],
  },
  {
    id: "little-wonders",
    title: "Little Wonders",
    description: "Thoughtful discoveries for babies, children and growing minds.",
    subcategories: ["Baby Care", "Kids' Clothing", "Toys", "Learning & Games", "Kids' Accessories"],
  },
  {
    id: "gourmet",
    title: "Gourmet",
    description: "Explore kitchen discoveries, food essentials and culinary experiences.",
    subcategories: ["Packaged Foods", "Tea & Coffee", "Kitchen Tools", "Baking", "Gourmet Gifts"],
  },
  {
    id: "pet-society",
    title: "Pet Society",
    description: "Everyday essentials and delightful discoveries for beloved companions.",
    subcategories: ["Pet Food", "Toys", "Grooming", "Beds & Furniture", "Walking Accessories"],
  },
  {
    id: "automotive",
    title: "Automotive",
    description: "Useful upgrades and accessories for life on the road.",
    subcategories: ["Car Accessories", "Bike Accessories", "Care & Cleaning", "Travel Essentials", "Vehicle Electronics"],
  },
  {
    id: "makers",
    title: "Makers",
    description: "Tools, materials and creative essentials for people who love to make.",
    subcategories: ["DIY Tools", "Craft Supplies", "Workshop Essentials", "Art Materials", "Creative Kits"],
  },
  {
    id: "nature",
    title: "Nature",
    description: "Bring natural beauty and greener living into your everyday world.",
    subcategories: ["Plants", "Gardening", "Planters", "Garden Tools", "Outdoor Living"],
  },
  {
    id: "collectors-vault",
    title: "Collector's Vault",
    description: "Distinctive finds, limited editions and objects worth collecting.",
    subcategories: ["Collectibles", "Art Editions", "模型 & Figurines", "Vintage Finds", "Special Gifts"],
  },
];
