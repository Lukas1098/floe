import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const config = {
  $schema: "https://docs.renovatebot.com/renovate-schema.json",
  extends: ["config:best-practices"],
};

export const configureRenovate = async (destination: string) => {
  await writeFile(join(destination, "renovate.json"), `${JSON.stringify(config, null, 2)}\n`);
};
