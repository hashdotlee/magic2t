import type { UserConfig } from "@commitlint/types";

const config: UserConfig = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "scope-enum": [
      2,
      "always",
      [
        "auth",
        "users",
        "customers",
        "products",
        "recipes",
        "inventory",
        "orders",
        "shipping",
        "promotions",
        "payments",
        "partners",
        "accounting",
        "reports",
        "ui",
        "api",
        "web",
        "storefront",
        "portal",
        "deps",
        "config",
      ],
    ],
    "scope-empty": [2, "never"],
    "subject-case": [2, "always", "lower-case"],
    "type-enum": [
      2,
      "always",
      [
        "feat",
        "fix",
        "refactor",
        "docs",
        "style",
        "test",
        "chore",
        "perf",
        "ci",
        "build",
        "revert",
      ],
    ],
  },
};

export default config;
