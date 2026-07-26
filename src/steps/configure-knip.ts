import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const config = {
  $schema: "https://unpkg.com/knip@6/schema.json",
  entry: ["src/components/ui/button.tsx"],
  ignoreDependencies: ["@testing-library/react", "lefthook", "lucide-react"],
};

export const configureKnip = async (destination: string) => {
  await writeFile(join(destination, "knip.json"), `${JSON.stringify(config, null, 2)}\n`);
};
