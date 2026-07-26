import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const config = {
  $schema: "./node_modules/oxfmt/configuration_schema.json",
};

export const configureOxfmt = async (destination: string) => {
  await writeFile(join(destination, ".oxfmtrc.json"), `${JSON.stringify(config, null, 2)}\n`);
};
