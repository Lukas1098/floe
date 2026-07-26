import { execa } from "execa";

export const installTooling = async (destination: string) => {
  await execa("pnpm", ["add", "--save-dev", "oxlint@latest", "oxfmt@latest"], { cwd: destination });
};

export const installLefthook = async (destination: string) => {
  const options = {
    cwd: destination,
    env: { INIT_CWD: destination },
  };

  await execa("pnpm", ["add", "--save-dev", "lefthook@latest", "--ignore-scripts=false"], options);
  await execa("pnpm", ["run", "prepare"], options);
};

export const formatProject = async (destination: string) => {
  await execa("pnpm", ["format"], { cwd: destination });
};

export const validateLefthook = async (destination: string) => {
  await execa("pnpm", ["exec", "lefthook", "validate"], { cwd: destination });
  await execa("pnpm", ["exec", "lefthook", "check-install"], { cwd: destination });
};
