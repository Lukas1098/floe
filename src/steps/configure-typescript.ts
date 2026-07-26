import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

type TypeScriptConfig = {
  compilerOptions?: Record<string, unknown>;
};

const strictOptions = {
  noUncheckedIndexedAccess: true,
  noFallthroughCasesInSwitch: true,
  noImplicitOverride: true,
  forceConsistentCasingInFileNames: true,
};

export const configureTypeScript = async (destination: string) => {
  const path = join(destination, "tsconfig.json");
  const config = JSON.parse(await readFile(path, "utf8")) as TypeScriptConfig;

  config.compilerOptions = {
    ...config.compilerOptions,
    strict: true,
    ...strictOptions,
  };

  await writeFile(path, `${JSON.stringify(config, null, 2)}\n`);
};
