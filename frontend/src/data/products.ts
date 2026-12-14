
export type Product = {
  id: number;
  slug: string;
  name: string;
  category: string;
  price: number;
  oldPrice: number;
  image: string;
  tag: string;
  description: string;
  inStock: boolean;
};

export const categories = [
  { name: "All Finds", icon: "✳" },
  { name: "Fashion", icon: "◇" },
  { name: "Electronics", icon: "⌁" },
  { name: "Home & Living", icon: "⌂" },
  { name: "Accessories", icon: "✧" },
];

export const products: Product[] = [
  {
    id: 1,
    slug: "aura-minimal-watch",
    name: "Aura Minimal Watch",
    category: "Fashion",
    price: 1499,
    oldPrice: 2299,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700&q=85",
    tag: "BESTSELLER",
    description: "A minimal everyday watch with a timeless design.",
    inStock: true,
  },
  {
    id: 2,
    slug: "everyday-carry-backpack",
    name: "Everyday Carry Backpack",
    category: "Accessories",
    price: 1899,
    oldPrice: 2799,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700&q=85",
    tag: "TRENDING",
    description: "A versatile backpack for everyday essentials.",
    inStock: true,
  },
  {
    id: 3,
    slug: "studio-wireless-headphones",
    name: "Studio Wireless Headphones",
    category: "Electronics",
    price: 2499,
    oldPrice: 3499,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=85",
    tag: "JOY PICK",
    description: "A stylish audio accessory for everyday listening.",
    inStock: true,
  },
  {
    id: 4,
    slug: "modern-ceramic-vase",
    name: "Modern Ceramic Vase",
    category: "Home & Living",
    price: 899,
    oldPrice: 1299,
    image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=700&q=85",
    tag: "NEW FIND",
    description: "A decorative ceramic accent for modern spaces.",
    inStock: true,
  },
];
