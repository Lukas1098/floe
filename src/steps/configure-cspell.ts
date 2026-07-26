import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const config = {
  $schema: "https://raw.githubusercontent.com/streetsidesoftware/cspell/main/cspell.schema.json",
  version: "0.2",
  language: "en",
  useGitignore: true,
  ignorePaths: ["node_modules/**", ".next/**", "pnpm-lock.yaml"],
  words: [
    "clsx",
    "cspell",
    "esbuild",
    "floe",
    "lefthook",
    "nextjs",
    "oxfmt",
    "oxlint",
    "pnpm",
    "shadcn",
    "turbopack",
    "unrs",
    "vitest",
  ],
};

export const configureCspell = async (destination: string) => {
  await writeFile(join(destination, "cspell.json"), `${JSON.stringify(config, null, 2)}\n`);
};
