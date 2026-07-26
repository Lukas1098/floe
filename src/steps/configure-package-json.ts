import { readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

type PackageJson = {
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};

const scripts = {
  dev: "next dev",
  build: "next build",
  start: "next start",
  lint: "oxlint",
  "lint:fix": "oxlint --fix",
  format: "oxfmt",
  "format:check": "oxfmt --check",
  typecheck: "tsc --noEmit",
  test: "vitest",
  "test:run": "vitest run --passWithNoTests",
  knip: "knip",
  spellcheck: "cspell .",
  analyze: "next experimental-analyze",
  check: "pnpm format:check && pnpm lint && pnpm typecheck && pnpm test:run && pnpm knip",
  "check:fix": "pnpm format && pnpm lint:fix",
  prepare: "node scripts/install-hooks.mjs",
};

const eslintConfigs = [
  ".eslintignore",
  ".eslintrc",
  ".eslintrc.cjs",
  ".eslintrc.js",
  ".eslintrc.json",
  "eslint.config.cjs",
  "eslint.config.cts",
  "eslint.config.js",
  "eslint.config.mjs",
  "eslint.config.mts",
  "eslint.config.ts",
];

const isEslintPackage = (name: string) =>
  name === "eslint" ||
  name.startsWith("eslint-") ||
  name.startsWith("@eslint/") ||
  name.startsWith("@typescript-eslint/") ||
  name === "@next/eslint-plugin-next";

export const configurePackageJson = async (destination: string) => {
  const packagePath = join(destination, "package.json");
  const packageJson = JSON.parse(await readFile(packagePath, "utf8")) as PackageJson;

  packageJson.scripts = scripts;

  for (const dependencies of [packageJson.dependencies, packageJson.devDependencies]) {
    if (!dependencies) continue;

    for (const name of Object.keys(dependencies)) {
      if (isEslintPackage(name)) delete dependencies[name];
    }
  }

  await Promise.all([
    writeFile(packagePath, `${JSON.stringify(packageJson, null, 2)}\n`),
    ...eslintConfigs.map((file) => rm(join(destination, file), { force: true, recursive: true })),
  ]);
};
