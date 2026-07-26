import { lstat } from "node:fs/promises";
import { join } from "node:path";
import { execa } from "execa";

const developmentDependencies = [
  "@types/node@^24",
  "@testing-library/dom@latest",
  "@testing-library/jest-dom@latest",
  "@testing-library/react@latest",
  "@vitejs/plugin-react@latest",
  "cspell@latest",
  "jsdom@latest",
  "knip@latest",
  "lefthook@latest",
  "oxfmt@latest",
  "oxlint@latest",
  "vitest@latest",
];

export const installTooling = async (destination: string) => {
  await execa("pnpm", ["add", "@t3-oss/env-nextjs@latest", "zod@latest"], { cwd: destination });
  await execa("pnpm", ["add", "--save-dev", ...developmentDependencies], { cwd: destination });
};

export const initializeShadcn = async (destination: string) => {
  await execa("pnpm", ["dlx", "shadcn@latest", "init", "--defaults", "--no-monorepo", "--silent"], {
    cwd: destination,
  });
};

export const formatProject = async (destination: string) => {
  await execa("pnpm", ["format"], { cwd: destination });
};

export const validateLefthook = async (destination: string) => {
  await execa("pnpm", ["exec", "lefthook", "validate"], { cwd: destination });
  await execa("pnpm", ["run", "prepare"], { cwd: destination });

  try {
    await lstat(join(destination, ".git"));
    await execa("pnpm", ["exec", "lefthook", "check-install"], { cwd: destination });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
};
