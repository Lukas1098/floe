#!/usr/bin/env node

import * as prompts from "@clack/prompts";
import { cli } from "cleye";
import packageJson from "../package.json" with { type: "json" };
import { createProject } from "./create.js";

const { description, version } = packageJson;

try {
  await cli(
    {
      name: "floe",
      version,
      parameters: ["<project-name>"],
      strictFlags: true,
      help: {
        description,
        examples: "floe my-app",
      },
    },
    async (argv) => {
      await createProject(argv._.projectName);
    },
  );
} catch (error) {
  prompts.cancel(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
