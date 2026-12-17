
export type CategoryJourney = {
  id: string;
  title: string;
  description: string;
  subcategories: string[];
};

export const categoryJourneys: CategoryJourney[] = [
  {
    id: "art-house",
    title: "The Art House",
    description: "Art, original creations and objects shaped by imagination.",
    subcategories: ["Paintings", "Sculptures", "Wall Art", "Art Prints", "Handcrafted Decor"],
  },
  {
    id: "heritage-traditions",
    title: "Heritage & Traditions",
    description: "Traditions, regional craftsmanship and cultural treasures.",
    subcategories: ["Traditional Crafts", "Handloom", "Ethnic Decor", "Cultural Accessories", "Heritage Gifts"],
  },
  {
    id: "style-atelier",
    title: "The Style Atelier",
    description: "Clothing, footwear, jewellery and personal style.",
    subcategories: ["Men's Fashion", "Women's Fashion", "Footwear", "Bags", "Watches", "Accessories"],
  },
  {
    id: "future-lab",
    title: "The Future Lab",
    description: "Devices, technology and innovations for modern living.",
    subcategories: ["Smart Devices", "Mobile Accessories", "Computers", "Audio", "Gaming", "Gadgets"],
  },
  {
    id: "living-gallery",
    title: "Living Gallery",
    description: "Thoughtful essentials and beautiful objects for every space.",
    subcategories: ["Furniture", "Lighting", "Home Decor", "Kitchen", "Bedding", "Storage"],
  },
  {
    id: "beauty-ritual",
    title: "The Beauty Ritual",
    description: "Beauty, grooming, skincare and personal care essentials.",
    subcategories: ["Skincare", "Haircare", "Makeup", "Fragrances", "Personal Care"],
  },
  {
    id: "motion-adventure",
    title: "Motion & Adventure",
    description: "Movement, exploration, training and outdoor living.",
    subcategories: ["Fitness", "Sportswear", "Outdoor Gear", "Yoga", "Cycling", "Sports Accessories"],
  },
  {
    id: "knowledge-library",
    title: "The Knowledge Library",
    description: "Books, music, stationery and creative learning.",
    subcategories: ["Books", "Stationery", "Art Supplies", "Educational Tools", "Office Essentials"],
  },
  {
    id: "little-wonders",
    title: "Little Wonders",
    description: "Discoveries for babies, children, play and learning.",
    subcategories: ["Baby Care", "Kids' Clothing", "Toys", "Learning & Games", "Kids' Accessories"],
  },
  {
    id: "gourmet-collection",
    title: "The Gourmet Collection",
    description: "Specialty foods, gourmet ingredients and kitchen essentials.",
    subcategories: ["Packaged Foods", "Tea & Coffee", "Kitchen Tools", "Baking", "Gourmet Gifts"],
  },
  {
    id: "pet-society",
    title: "The Pet Society",
    description: "Products for the animals who make life more joyful.",
    subcategories: ["Pet Food", "Toys", "Grooming", "Beds & Furniture", "Walking Accessories"],
  },
  {
    id: "automotive-studio",
    title: "The Automotive Studio",
    description: "Vehicle accessories, travel essentials and car care.",
    subcategories: ["Car Accessories", "Bike Accessories", "Care & Cleaning", "Travel Essentials", "Vehicle Electronics"],
  },
  {
    id: "makers-workshop",
    title: "The Maker's Workshop",
    description: "Equipment and supplies for makers and creators.",
    subcategories: ["DIY Tools", "Craft Supplies", "Workshop Essentials", "Art Materials", "Creative Kits"],
  },
  {
    id: "nature-outdoors",
    title: "Nature & Outdoors",
    description: "Gardening and outdoor living discoveries.",
    subcategories: ["Plants", "Gardening", "Planters", "Garden Tools", "Outdoor Living"],
  },
  {
    id: "collectors-vault",
    title: "The Collector's Vault",
    description: "Special objects, hobbies, memorabilia and rare discoveries.",
    subcategories: ["Collectibles", "Art Editions", "Figurines", "Vintage Finds", "Special Gifts"],
  },
];
