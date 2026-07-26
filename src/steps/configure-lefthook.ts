import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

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

const installer = `import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

if (existsSync(".git")) {
  const result = spawnSync(
    process.execPath,
    ["node_modules/lefthook/bin/index.js", "install"],
    { stdio: "inherit" },
  );

  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}
`;

export const configureLefthook = async (destination: string) => {
  const scripts = join(destination, "scripts");
  await mkdir(scripts, { recursive: true });
  await Promise.all([
    writeFile(join(destination, "lefthook.yml"), config),
    writeFile(join(scripts, "install-hooks.mjs"), installer),
  ]);
};
