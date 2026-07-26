import assert from "node:assert/strict";
import { lstat, mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { cleanNextTemplate } from "../dist/steps/clean-next-template.js";
import { configureCi } from "../dist/steps/configure-ci.js";
import { configureCspell } from "../dist/steps/configure-cspell.js";
import { configureEnv } from "../dist/steps/configure-env.js";
import { configureKnip } from "../dist/steps/configure-knip.js";
import { configureLefthook } from "../dist/steps/configure-lefthook.js";
import { configureNext } from "../dist/steps/configure-next.js";
import { configureOxfmt } from "../dist/steps/configure-oxfmt.js";
import { configureOxlint } from "../dist/steps/configure-oxlint.js";
import { configurePackageJson } from "../dist/steps/configure-package-json.js";
import { configurePnpm } from "../dist/steps/configure-pnpm.js";
import { configureRenovate } from "../dist/steps/configure-renovate.js";
import { configureTesting } from "../dist/steps/configure-testing.js";
import { configureTypeScript } from "../dist/steps/configure-typescript.js";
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
    writeFile(
      join(destination, "tsconfig.json"),
      JSON.stringify({
        compilerOptions: {
          strict: true,
          paths: {
            "@/*": ["./src/*"],
          },
        },
      }),
    ),
  ]);

  await configurePackageJson(destination);
  await configurePnpm(destination, "11.17.0");
  await Promise.all([
    configureCi(destination),
    configureCspell(destination),
    configureEnv(destination),
    configureKnip(destination),
    configureNext(destination),
    configureOxlint(destination),
    configureOxfmt(destination),
    configureRenovate(destination),
    configureTesting(destination),
    configureTypeScript(destination),
  ]);

  const packageJson = JSON.parse(await readFile(join(destination, "package.json"), "utf8"));
  const tsconfig = JSON.parse(await readFile(join(destination, "tsconfig.json"), "utf8"));
  const workspace = await readFile(join(destination, "pnpm-workspace.yaml"), "utf8");
  const workflow = await readFile(join(destination, ".github", "workflows", "ci.yml"), "utf8");
  const env = await readFile(join(destination, "src", "env.ts"), "utf8");
  const knip = JSON.parse(await readFile(join(destination, "knip.json"), "utf8"));

  assert.equal(packageJson.scripts.dev, "next dev");
  assert.equal(
    packageJson.scripts.check,
    "pnpm format:check && pnpm lint && pnpm typecheck && pnpm test:run && pnpm knip",
  );
  assert.equal(packageJson.scripts.test, "vitest");
  assert.equal(packageJson.scripts["test:run"], "vitest run --passWithNoTests");
  assert.equal(packageJson.scripts.spellcheck, "cspell .");
  assert.equal(packageJson.scripts.analyze, "next experimental-analyze");
  assert.equal(packageJson.scripts.prepare, "node scripts/install-hooks.mjs");
  assert.equal(packageJson.engines.node, ">=24");
  assert.equal(packageJson.packageManager, "pnpm@11.17.0");
  assert.equal(packageJson.devDependencies.eslint, undefined);
  assert.equal(packageJson.devDependencies["eslint-config-next"], undefined);
  assert.deepEqual(
    {
      strict: tsconfig.compilerOptions.strict,
      noUncheckedIndexedAccess: tsconfig.compilerOptions.noUncheckedIndexedAccess,
      noFallthroughCasesInSwitch: tsconfig.compilerOptions.noFallthroughCasesInSwitch,
      noImplicitOverride: tsconfig.compilerOptions.noImplicitOverride,
      forceConsistentCasingInFileNames: tsconfig.compilerOptions.forceConsistentCasingInFileNames,
    },
    {
      strict: true,
      noUncheckedIndexedAccess: true,
      noFallthroughCasesInSwitch: true,
      noImplicitOverride: true,
      forceConsistentCasingInFileNames: true,
    },
  );
  const nextConfig = await readFile(join(destination, "next.config.ts"), "utf8");
  assert.match(nextConfig, /typedRoutes: true/);
  assert.match(nextConfig, /import \{ env \} from "\.\/src\/env"/);
  assert.match(env, /createEnv/);
  assert.match(env, /client: \{\}/);
  assert.doesNotMatch(env, /DATABASE_URL|STRIPE|OPENAI/);
  assert.deepEqual(knip.entry, ["src/components/ui/button.tsx"]);
  assert.deepEqual(knip.ignoreDependencies, ["@testing-library/react", "lefthook", "lucide-react"]);
  assert.match(workspace, /allowBuilds:\n  esbuild: true/);
  assert.match(workspace, /lefthook: false/);
  assert.match(workspace, /minimumReleaseAge: 1440/);
  assert.match(workspace, /minimumReleaseAgeStrict: false/);
  assert.doesNotMatch(
    workspace,
    /onlyBuiltDependencies|ignoredBuiltDependencies|neverBuiltDependencies/,
  );
  assert.equal(await readFile(join(destination, ".node-version"), "utf8"), "24\n");
  assert.match(workflow, /actions\/checkout@v6/);
  assert.match(workflow, /pnpm\/action-setup@v6/);
  assert.match(workflow, /actions\/setup-node@v6/);
  assert.match(workflow, /pnpm install --frozen-lockfile/);
  assert.match(workflow, /pnpm check/);
  assert.match(workflow, /pnpm build/);
  assert.doesNotMatch(workflow, /spellcheck|experimental-analyze|publish/);
  assert.deepEqual(JSON.parse(await readFile(join(destination, "renovate.json"), "utf8")).extends, [
    "config:best-practices",
  ]);
  assert.match(
    await readFile(join(destination, "vitest.config.mts"), "utf8"),
    /tsconfigPaths: true/,
  );
  assert.doesNotMatch(
    await readFile(join(destination, "vitest.config.mts"), "utf8"),
    /vite-tsconfig-paths/,
  );
  assert.match(
    await readFile(join(destination, "vitest.setup.ts"), "utf8"),
    /@testing-library\/jest-dom\/vitest/,
  );
  const cspell = JSON.parse(await readFile(join(destination, "cspell.json"), "utf8"));
  assert.equal(cspell.useGitignore, true);
  assert.ok(cspell.words.includes("floe"));
  await Promise.all([
    readFile(join(destination, ".oxlintrc.json")),
    readFile(join(destination, ".oxfmtrc.json")),
  ]);
  await assert.rejects(readFile(join(destination, "eslint.config.mjs")));
});

test("cleans the create-next-app starter", async (t) => {
  const destination = await mkdtemp(join(tmpdir(), "create-floe-"));
  const app = join(destination, "src", "app");
  const publicDirectory = join(destination, "public");
  t.after(() => rm(destination, { recursive: true, force: true }));

  await Promise.all([mkdir(app, { recursive: true }), mkdir(publicDirectory, { recursive: true })]);

  const assets = ["file.svg", "globe.svg", "next.svg", "vercel.svg", "window.svg"];
  await Promise.all([
    writeFile(
      join(app, "layout.tsx"),
      `import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

export const metadata: Metadata = {
  title: "Create Next App",
  description: "Generated by create next app",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className="min-h-full">{children}</body></html>;
}
`,
    ),
    writeFile(
      join(app, "globals.css"),
      `@import "tailwindcss";

:root {
  --background: #ffffff;
}

@theme inline {
  --color-background: var(--background);
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
}

body {
  background: var(--background);
}
`,
    ),
    writeFile(join(app, "page.tsx"), `const image = "/vercel.svg";\n`),
    writeFile(join(publicDirectory, "robots.txt"), "User-agent: *\n"),
    ...assets.map((asset) => writeFile(join(publicDirectory, asset), asset)),
  ]);

  await cleanNextTemplate(destination);

  const [page, layout, globals] = await Promise.all([
    readFile(join(app, "page.tsx"), "utf8"),
    readFile(join(app, "layout.tsx"), "utf8"),
    readFile(join(app, "globals.css"), "utf8"),
  ]);

  assert.match(page, />floe</);
  assert.match(page, /flex min-h-screen items-center justify-center/);
  assert.doesNotMatch(page, /next\/image|vercel\.svg|Deploy Now/);
  assert.match(layout, /title: "Next\.js App"/);
  assert.match(layout, /description: "Generated with Floe"/);
  assert.match(layout, /className="min-h-full font-sans"/);
  assert.doesNotMatch(layout, /Create Next App/);
  assert.match(globals, /@import "tailwindcss"/);
  assert.match(globals, /--font-sans: var\(--font-geist-sans\)/);
  assert.doesNotMatch(globals, /--background|--color-background|background:/);
  assert.equal((await lstat(join(destination, "src", "components", "ui"))).isDirectory(), true);
  assert.equal((await lstat(join(destination, "src", "lib"))).isDirectory(), true);
  assert.equal(await readFile(join(publicDirectory, "robots.txt"), "utf8"), "User-agent: *\n");

  for (const asset of assets) {
    await assert.rejects(readFile(join(publicDirectory, asset)));
  }
});

test("configures fast staged checks for Lefthook", async (t) => {
  const destination = await mkdtemp(join(tmpdir(), "create-floe-"));
  t.after(() => rm(destination, { recursive: true, force: true }));

  await configureLefthook(destination);
  await configureLefthook(destination);

  const lefthook = await readFile(join(destination, "lefthook.yml"), "utf8");
  const installer = await readFile(join(destination, "scripts", "install-hooks.mjs"), "utf8");

  assert.match(lefthook, /pre-commit:/);
  assert.match(lefthook, /glob: "\*\.\{js,jsx,ts,tsx,mjs,cjs\}"/);
  assert.match(lefthook, /pnpm oxlint --fix \{staged_files\}/);
  assert.match(lefthook, /pnpm oxfmt --no-error-on-unmatched-pattern \{staged_files\}/);
  assert.equal(lefthook.match(/stage_fixed: true/g)?.length, 2);
  assert.match(installer, /existsSync\("\.git"\)/);
  assert.match(installer, /node_modules\/lefthook\/bin\/index\.js/);
});
