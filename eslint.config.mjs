import path from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const compat = new FlatCompat({ baseDirectory: __dirname });

const eslintConfig = [
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts"] },
  ...compat.extends("next/core-web-vitals", "next/typescript", "prettier"),
  {
    rules: {
      "no-undef": "off",
    },
  },
  {
    // Global ambient types: they are used without being imported.
    files: ["types/**/*.d.ts"],
    rules: { "@typescript-eslint/no-unused-vars": "off" },
  },
];

export default eslintConfig;
