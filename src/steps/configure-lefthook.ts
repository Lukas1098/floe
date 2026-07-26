import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

type PackageJson = {
  scripts?: Record<string, string>;
  pnpm?: {
    onlyBuiltDependencies?: string[];
    [key: string]: unknown;
  };
};

const config = `pre-commit:
  jobs:
    - name: lint
      glob: "*.{js,jsx,ts,tsx,mjs,cjs}"
      run: pnpm oxlint --fix {staged_files}
      stage_fixed: true
    - name: format
      run: pnpm oxfmt --no-error-on-unmatched-pattern {staged_files}
      stage_fixed: true
`;

const addSectionEntry = (source: string, key: string, entry: string) => {
  const lines = source.replaceAll("\r\n", "\n").trimEnd().split("\n");
  const sectionStart = lines.indexOf(`${key}:`);

  if (sectionStart === -1) {
    return `${lines.join("\n")}\n${key}:\n${entry}\n`;
  }

  let sectionEnd = sectionStart + 1;

  while (sectionEnd < lines.length) {
    const line = lines[sectionEnd];
    if (line === undefined || (line !== "" && !/^\s/.test(line))) break;
    sectionEnd += 1;
  }

  if (lines.slice(sectionStart + 1, sectionEnd).some((line) => line.trim() === entry.trim())) {
    return `${lines.join("\n")}\n`;
  }

  while (sectionEnd > sectionStart + 1 && lines[sectionEnd - 1]?.trim() === "") {
    sectionEnd -= 1;
  }

  lines.splice(sectionEnd, 0, entry);
  return `${lines.join("\n")}\n`;
};

export const configureLefthook = async (destination: string) => {
  const packagePath = join(destination, "package.json");
  const workspacePath = join(destination, "pnpm-workspace.yaml");
  const packageJson = JSON.parse(await readFile(packagePath, "utf8")) as PackageJson;
  let workspace: string | undefined;

  try {
    workspace = await readFile(workspacePath, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }

  const usesAllowBuilds = workspace !== undefined && /^allowBuilds:\s*$/m.test(workspace);

  packageJson.scripts = {
    ...packageJson.scripts,
    prepare: "lefthook install",
  };

  if (!usesAllowBuilds) {
    const onlyBuiltDependencies = packageJson.pnpm?.onlyBuiltDependencies ?? [];
    packageJson.pnpm = {
      ...packageJson.pnpm,
      onlyBuiltDependencies: [...new Set([...onlyBuiltDependencies, "lefthook"])],
    };
  }

  const writes = [
    writeFile(packagePath, `${JSON.stringify(packageJson, null, 2)}\n`),
    writeFile(join(destination, "lefthook.yml"), config),
  ];

  if (workspace !== undefined) {
    writes.push(
      writeFile(
        workspacePath,
        usesAllowBuilds
          ? addSectionEntry(workspace, "allowBuilds", "  lefthook: true")
          : addSectionEntry(workspace, "onlyBuiltDependencies", "  - lefthook"),
      ),
    );
  }

  await Promise.all(writes);
};
