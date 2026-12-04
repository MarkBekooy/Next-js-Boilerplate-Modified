// oxlint-disable anti-slop/require-readable-spacing -- Avoid databaseJsPlugin spacing issues

import { defineConfig } from "oxlint";
import type { OxlintConfig } from "oxlint";
import antiSlop from "ultracite/oxlint/anti-slop";
import core from "ultracite/oxlint/core";
import { jsPluginSettings, selectJsPlugins } from "ultracite/oxlint/js-plugins";
import next from "ultracite/oxlint/next";
import nextJsPlugins from "ultracite/oxlint/next/js-plugins";
import react from "ultracite/oxlint/react";
import tanstack from "ultracite/oxlint/tanstack";
import tanstackJsPlugins from "ultracite/oxlint/tanstack/js-plugins";
import vitestPreset from "ultracite/oxlint/vitest";

import clerk from "./oxlint/clerk.mjs";
import nextIntl from "./oxlint/next-intl.mjs";
import tailwind from "./oxlint/tailwind.mjs";

// --- Start of JavaScript plugin configurations for oxlint ---
const jsPlugins = selectJsPlugins(["github", "react-doctor"]);
const databaseJsPlugin = {
  name: "database",
  specifier: "./oxlint/database-plugin.mjs",
};
const drizzleJsPlugin = { name: "drizzle", specifier: "eslint-plugin-drizzle" };
const errorHandlingJsPlugin = {
  name: "error-handling",
  specifier: "./oxlint/error-handling-plugin.mjs",
};
const httpJsPlugin = {
  name: "http",
  specifier: "./oxlint/http-plugin.mjs",
};
const shadcnJsPlugin = { name: "shadcn", specifier: "@shadcn/lint" };
// --- End of JavaScript plugin configurations for oxlint ---

const vitest = {
  ...vitestPreset,
  overrides: vitestPreset.overrides?.map((override) => ({
    ...override,
    rules: {
      ...override.rules,
      "vitest/prefer-import-in-mock": "off",
      "vitest/prefer-importing-vitest-globals": "error",
    },
  })),
} satisfies OxlintConfig;

export default defineConfig({
  extends: [
    core,
    react,
    next,
    nextJsPlugins,
    jsPlugins,
    clerk,
    tanstack,
    tanstackJsPlugins,
    tailwind,
    antiSlop,
    vitest,
    nextIntl,
  ],
  ignorePatterns: [
    ...(core.ignorePatterns ?? []),
    ".agents/skills/**/*",
    "migrations/**/*",
    "src/components/ui/**/*",
  ],
  jsPlugins: [
    ...(jsPlugins.jsPlugins ?? []),
    databaseJsPlugin,
    drizzleJsPlugin,
    errorHandlingJsPlugin,
    httpJsPlugin,
    ...(nextIntl.jsPlugins ?? []),
    shadcnJsPlugin,
  ],
  options: {
    reportUnusedDisableDirectives: "error",
  },
  overrides: [
    {
      // Config and startup files run before the validated application environment is available.
      files: [
        "src/libs/env.ts",
        "src/libs/arcjet.ts",
        "src/proxy.ts",
        "src/instrumentation*.ts",
        "next.config.ts",
        "drizzle.config.ts",
        "playwright.config.ts",
        "scripts/dev.mjs",
      ],
      rules: {
        "no-restricted-properties": "off",
      },
    },
    {
      files: ["src/libs/**", "**/route.ts"],
      rules: {
        "http/require-fetch-signal": "warn",
      },
    },
    {
      // The helper implements the native error handling used by all callers.
      files: ["src/utils/try-catch.ts"],
      rules: {
        "error-handling/prefer-try-catch": "off",
      },
    },
    {
      files: ["src/libs/db/schema.ts"],
      rules: {
        "sort-keys": "off",
      },
    },
    {
      files: ["src/instrumentation.ts", "src/utils/try-catch.ts"],
      rules: {
        "anti-slop/require-safety-comment-for-type-assertion": "off",
      },
    },
  ],
  rules: {
    "anti-slop/no-module-mocking": "off",
    "anti-slop/no-runtime-typeof": ["error", { allowInTypeGuards: true }],
    "database/require-validated-writes": "error",
    "error-handling/prefer-try-catch": "error",
    "http/no-discarded-response": "error",
    "http/no-fetch-promise-chain": "warn",
    "http/no-secret-in-url": "warn",
    "http/require-fetch-ok": "warn",
    "drizzle/enforce-delete-with-where": [
      "error",
      { drizzleObjectName: ["db", "tx"] },
    ],
    "drizzle/enforce-update-with-where": [
      "error",
      { drizzleObjectName: ["db", "tx"] },
    ],
    "func-style": ["error", "declaration"],
    "github/filenames-match-regex": "off",
    "jsdoc/require-param": "error",
    "jsdoc/require-returns": "error",
    "jsx-a11y/aria-role": "error",
    "max-lines": ["error", { max: 500 }],
    "max-lines-per-function": [
      "error",
      { max: 100, skipBlankLines: true, skipComments: true },
    ],
    "no-inline-comments": "off",
    "no-negated-condition": "error",
    "no-restricted-properties": [
      "error",
      {
        object: "process",
        property: "env",
        message:
          'Import { Env } from "@/libs/env" and read Env.YOUR_VARIABLE so it is validated. Add missing variables to src/libs/env.ts.',
      },
    ],
    "no-restricted-globals": [
      "error",
      {
        checkGlobalObject: true,
        globalObjects: ["global"],
        globals: [
          {
            name: "console",
            message:
              "Use logger from @/libs/logger instead of console methods.",
          },
        ],
      },
    ],
    "no-unused-vars": "error",
    "no-use-before-define": ["error", { functions: false }],
    "no-warning-comments": "off",
    "react-doctor/no-barrel-import": "error",
    "react-doctor/no-giant-component": "off",
    "react/function-component-definition": [
      "error",
      {
        namedComponents: "function-declaration",
        unnamedComponents: "function-expression",
      },
    ],
    "shadcn/no-inline-styles": "error",
    "shadcn/no-restyle": ["error", { allow: ["layout"] }],
    "shadcn/require-static-classes": "error",
    "typescript/consistent-type-definitions": ["error", "type"],
    "typescript/consistent-type-imports": "error",
    "unicorn/filename-case": "off",
    "unicorn/prefer-export-from": "error",
  },
  settings: {
    ...jsPluginSettings,
    ...nextIntl.settings,
    shadcn: {
      note: "Read DESIGN.md for design rules and approved exceptions.",
    },
    tailwindcss: {
      entryPoint: "src/app/globals.css",
    },
  },
});
