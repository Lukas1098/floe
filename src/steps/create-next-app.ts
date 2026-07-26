import { execa } from "execa";

export const createNextApp = async (destination: string) => {
  await execa("pnpm", [
    "dlx",
    "create-next-app@latest",
    destination,
    "--ts",
    "--tailwind",
    "--app",
    "--src-dir",
    "--import-alias",
    "@/*",
    "--use-pnpm",
    "--no-linter",
    "--no-react-compiler",
    "--yes",
  ]);
};
