import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { execa } from "execa";

type PackageJson = {
  engines?: Record<string, string>;
  packageManager?: string;
};

const workspace = `allowBuilds:
  esbuild: true
  lefthook: false
  sharp: true
  unrs-resolver: true
minimumReleaseAge: 1440
minimumReleaseAgeStrict: false
`;

export const configurePnpm = async (destination: string, providedVersion?: string) => {
  const version =
    providedVersion ?? (await execa("pnpm", ["--version"], { cwd: destination })).stdout;
  const major = Number.parseInt(version.split(".")[0] ?? "", 10);

  if (!Number.isInteger(major) || major < 11) {
    throw new Error("Floe requires pnpm 11 or newer");
  }

  const packagePath = join(destination, "package.json");
  const packageJson = JSON.parse(await readFile(packagePath, "utf8")) as PackageJson;
  packageJson.engines = {
    ...packageJson.engines,
    node: ">=24",
  };
  packageJson.packageManager = `pnpm@${version.trim()}`;

  await Promise.all([
    writeFile(packagePath, `${JSON.stringify(packageJson, null, 2)}\n`),
    writeFile(join(destination, ".node-version"), "24\n"),
    writeFile(join(destination, "pnpm-workspace.yaml"), workspace),
  ]);
};
