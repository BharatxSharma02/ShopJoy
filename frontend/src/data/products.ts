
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

export const products: Product[] = [];
