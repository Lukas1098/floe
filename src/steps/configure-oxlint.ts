import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const config = {
  $schema: "./node_modules/oxlint/configuration_schema.json",
  categories: {
    correctness: "error",
  },
  plugins: ["unicorn", "typescript", "oxc", "react", "jsx-a11y", "nextjs"],
};

export const configureOxlint = async (destination: string) => {
  await writeFile(join(destination, ".oxlintrc.json"), `${JSON.stringify(config, null, 2)}\n`);
};
