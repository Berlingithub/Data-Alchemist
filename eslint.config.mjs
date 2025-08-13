import js from "@eslint/js";
import nextPlugin from "eslint-plugin-next";
import ts from "typescript-eslint";

export default [
  js.configs.recommended,
  ...ts.configs.recommended,
  ...nextPlugin.configs["core-web-vitals"],
  {
    languageOptions: {
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        project: false,
      },
    },
    rules: {},
  },
];
