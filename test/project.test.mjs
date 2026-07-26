import assert from "node:assert/strict";
import { lstat, mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { configureNext } from "../dist/steps/configure-next.js";
import { configureOxfmt } from "../dist/steps/configure-oxfmt.js";
import { configureOxlint } from "../dist/steps/configure-oxlint.js";
import { configurePackageJson } from "../dist/steps/configure-package-json.js";
import { resolveProject } from "../dist/utils/project.js";

test("validates project names and destinations", async (t) => {
  const cwd = await mkdtemp(join(tmpdir(), "create-floe-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));

  assert.deepEqual(await resolveProject("my-app", cwd), {
    name: "my-app",
    destination: join(cwd, "my-app"),
  });
  await assert.rejects(resolveProject("My App", cwd), /Invalid project name/);
  await assert.rejects(resolveProject("con", cwd), /Invalid project name/);
  await assert.rejects(resolveProject("my-app.", cwd), /Invalid project name/);

  await mkdir(join(cwd, "existing"));
  await assert.rejects(resolveProject("existing", cwd), /Destination already exists/);
});

test("applies the project configuration", async (t) => {
  const destination = await mkdtemp(join(tmpdir(), "create-floe-"));
  t.after(() => rm(destination, { recursive: true, force: true }));

  await mkdir(join(destination, "src", "app"), { recursive: true });
  await Promise.all([
    writeFile(
      join(destination, "package.json"),
      JSON.stringify({
        scripts: { dev: "next dev --turbopack", lint: "eslint" },
        dependencies: { next: "latest" },
        devDependencies: {
          eslint: "latest",
          "eslint-config-next": "latest",
          typescript: "latest",
        },
      }),
    ),
    writeFile(join(destination, "eslint.config.mjs"), "export default [];\n"),
  ]);

  await Promise.all([
    configurePackageJson(destination),
    configureNext(destination),
    configureOxlint(destination),
    configureOxfmt(destination),
  ]);

  const packageJson = JSON.parse(await readFile(join(destination, "package.json"), "utf8"));

  assert.equal(packageJson.scripts.dev, "next dev");
  assert.equal(packageJson.scripts.check, "pnpm format:check && pnpm lint && pnpm typecheck");
  assert.equal(packageJson.devDependencies.eslint, undefined);
  assert.equal(packageJson.devDependencies["eslint-config-next"], undefined);
  assert.match(await readFile(join(destination, "next.config.ts"), "utf8"), /typedRoutes: true/);
  await Promise.all([
    readFile(join(destination, ".oxlintrc.json")),
    readFile(join(destination, ".oxfmtrc.json")),
    lstat(join(destination, "src", "components")),
    lstat(join(destination, "src", "lib")),
  ]);
  await assert.rejects(readFile(join(destination, "eslint.config.mjs")));
});
