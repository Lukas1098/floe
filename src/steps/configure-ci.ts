import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const workflow = `name: CI

on:
  push:
  pull_request:

permissions:
  contents: read

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: pnpm/action-setup@v6
      - uses: actions/setup-node@v6
        with:
          node-version-file: .node-version
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm check
      - run: pnpm build
`;

export const configureCi = async (destination: string) => {
  const directory = join(destination, ".github", "workflows");
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, "ci.yml"), workflow);
};
