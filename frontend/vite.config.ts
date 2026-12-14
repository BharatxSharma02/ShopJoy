
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const storefrontEntry = fileURLToPath(
  new URL("./index.html", import.meta.url)
);

const adminEntry = fileURLToPath(
  new URL("./admin.html", import.meta.url)
);

const categoriesEntry = fileURLToPath(
  new URL("./categories.html", import.meta.url)
);

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        storefront: storefrontEntry,
        admin: adminEntry,
        categories: categoriesEntry,
      },
    },
  },
});
