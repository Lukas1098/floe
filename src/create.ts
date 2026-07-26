import { relative } from "node:path";
import * as prompts from "@clack/prompts";
import { cleanNextTemplate } from "./steps/clean-next-template.js";
import { configureLefthook } from "./steps/configure-lefthook.js";
import { configureNext } from "./steps/configure-next.js";
import { configureOxfmt } from "./steps/configure-oxfmt.js";
import { configureOxlint } from "./steps/configure-oxlint.js";
import { configurePackageJson } from "./steps/configure-package-json.js";
import { createNextApp } from "./steps/create-next-app.js";
import {
  formatProject,
  installLefthook,
  installTooling,
  validateLefthook,
} from "./steps/install-tooling.js";
import { resolveProject } from "./utils/project.js";

const runStep = async (pending: string, complete: string, task: () => Promise<void>) => {
  const spinner = prompts.spinner();
  spinner.start(pending);

  try {
    await task();
    spinner.stop(complete);
  } catch (error) {
    spinner.error(`${complete} failed`);
    throw error;
  }
};

export const createProject = async (input: string, cwd = process.cwd()) => {
  const project = await resolveProject(input, cwd);
  prompts.intro("floe");

  try {
    await runStep(`Creating ${project.name}`, "Next.js initialized", async () => {
      await createNextApp(project.destination);
    });

    await runStep("Configuring project", "Next.js configured", async () => {
      await configurePackageJson(project.destination);
      await configureNext(project.destination);
    });

    await runStep("Cleaning starter", "Starter cleaned", async () => {
      await cleanNextTemplate(project.destination);
    });

    await runStep("Installing Oxlint and Oxfmt", "Oxlint configured", async () => {
      await installTooling(project.destination);
      await configureOxlint(project.destination);
    });

    await runStep("Formatting project", "Oxfmt configured", async () => {
      await configureOxfmt(project.destination);
      await configureLefthook(project.destination);
      await formatProject(project.destination);
    });

    await runStep("Installing Git hooks", "Lefthook configured", async () => {
      await installLefthook(project.destination);
      await validateLefthook(project.destination);
    });
  } catch (error) {
    prompts.log.warn(`Partial files may remain at ${project.destination}`);
    throw error;
  }

  prompts.outro("Project ready");
  prompts.note(`cd ${relative(cwd, project.destination) || "."}\npnpm dev`, "Next steps");
};
