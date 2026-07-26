import { relative } from "node:path";
import * as prompts from "@clack/prompts";
import { cleanNextTemplate } from "./steps/clean-next-template.js";
import { configureCi } from "./steps/configure-ci.js";
import { configureCspell } from "./steps/configure-cspell.js";
import { configureEnv } from "./steps/configure-env.js";
import { configureKnip } from "./steps/configure-knip.js";
import { configureLefthook } from "./steps/configure-lefthook.js";
import { configureNext } from "./steps/configure-next.js";
import { configureOxfmt } from "./steps/configure-oxfmt.js";
import { configureOxlint } from "./steps/configure-oxlint.js";
import { configurePackageJson } from "./steps/configure-package-json.js";
import { configurePnpm } from "./steps/configure-pnpm.js";
import { configureRenovate } from "./steps/configure-renovate.js";
import { configureTesting } from "./steps/configure-testing.js";
import { configureTypeScript } from "./steps/configure-typescript.js";
import { createNextApp } from "./steps/create-next-app.js";
import {
  formatProject,
  initializeShadcn,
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
      await configureTypeScript(project.destination);
      await configurePnpm(project.destination);
    });

    await runStep("Cleaning starter", "Starter cleaned", async () => {
      await cleanNextTemplate(project.destination);
    });

    await runStep("Configuring project tooling", "Project tooling configured", async () => {
      await Promise.all([
        configureCi(project.destination),
        configureCspell(project.destination),
        configureEnv(project.destination),
        configureKnip(project.destination),
        configureLefthook(project.destination),
        configureOxfmt(project.destination),
        configureOxlint(project.destination),
        configureRenovate(project.destination),
        configureTesting(project.destination),
      ]);
    });

    await runStep("Installing project tooling", "Project tooling installed", async () => {
      await installTooling(project.destination);
    });

    await runStep("Initializing shadcn", "shadcn configured", async () => {
      await initializeShadcn(project.destination);
    });

    await runStep("Formatting project", "Project formatted", async () => {
      await formatProject(project.destination);
    });

    await runStep("Validating Git hooks", "Lefthook configured", async () => {
      await validateLefthook(project.destination);
    });
  } catch (error) {
    prompts.log.warn(`Partial files may remain at ${project.destination}`);
    throw error;
  }

  prompts.outro("Project ready");
  prompts.note(`cd ${relative(cwd, project.destination) || "."}\npnpm dev`, "Next steps");
};
