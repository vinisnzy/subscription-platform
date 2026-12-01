import node from "@subscription-platform/eslint-config/node";
import tseslint from "typescript-eslint";

export default [
  ...node,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: ["*.js", "*.mjs"],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
];
