import { execa } from "execa";

export const installTooling = async (destination: string) => {
  await execa("pnpm", ["add", "--save-dev", "oxlint@latest", "oxfmt@latest"], { cwd: destination });
};

export const formatProject = async (destination: string) => {
  await execa("pnpm", ["format"], { cwd: destination });
};
