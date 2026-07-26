import { lstat } from "node:fs/promises";
import { basename, resolve } from "node:path";

const validPackageName = /^[a-z0-9][a-z0-9._-]*$/;
const windowsReservedName = /^(?:aux|con|nul|prn|com[1-9]|lpt[1-9])(?:\.|$)/i;

const isMissing = (error: unknown) =>
  error instanceof Error && "code" in error && (error as NodeJS.ErrnoException).code === "ENOENT";

export type Project = {
  name: string;
  destination: string;
};

export const resolveProject = async (input: string, cwd = process.cwd()): Promise<Project> => {
  if (!input || input !== input.trim()) {
    throw new Error("Project name must not be empty or contain surrounding spaces.");
  }

  const destination = resolve(cwd, input);
  const name = basename(destination);

  if (
    name.length > 214 ||
    name.endsWith(".") ||
    !validPackageName.test(name) ||
    windowsReservedName.test(name)
  ) {
    throw new Error(
      `Invalid project name "${name}". Use lowercase letters, numbers, dots, underscores, or hyphens.`,
    );
  }

  try {
    await lstat(destination);
  } catch (error) {
    if (isMissing(error)) return { name, destination };
    throw error;
  }

  throw new Error(`Destination already exists: ${destination}`);
};
