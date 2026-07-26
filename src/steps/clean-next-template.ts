import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const page = `export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <h1 className="text-2xl font-semibold">floe</h1>
    </main>
  );
}
`;

const metadata = `export const metadata: Metadata = {
  title: "Next.js App",
  description: "Generated with Floe",
};`;

const demoAssets = ["file.svg", "globe.svg", "next.svg", "vercel.svg", "window.svg"];

const cleanLayout = (layout: string) => {
  const metadataPattern = /export const metadata: Metadata = \{[\s\S]*?\};/;

  if (!metadataPattern.test(layout)) {
    throw new Error("Could not find the generated Next.js metadata block");
  }

  return layout
    .replace(metadataPattern, metadata)
    .replace(/<body className="([^"]*)">/, (body, classes: string) =>
      classes.split(/\s+/).includes("font-sans") ? body : `<body className="${classes} font-sans">`,
    );
};

const cleanGlobals = (globals: string) => {
  const tailwindImport = globals.match(/^@import\s+["']tailwindcss["'];\s*$/m)?.[0];
  const inlineTheme = globals.match(/@theme\s+inline\s*\{[\s\S]*?\n\}/)?.[0];
  const fontVariables = inlineTheme?.match(/^\s*--font-[^:]+:.*;$/gm) ?? [];

  if (!tailwindImport) {
    throw new Error("Could not find the generated Tailwind import");
  }

  const fontTheme =
    fontVariables.length > 0 ? `@theme inline {\n${fontVariables.join("\n")}\n}` : undefined;

  return `${[tailwindImport, fontTheme].filter(Boolean).join("\n\n")}\n`;
};

export const cleanNextTemplate = async (destination: string) => {
  const app = join(destination, "src", "app");
  const publicDirectory = join(destination, "public");
  const [layout, globals] = await Promise.all([
    readFile(join(app, "layout.tsx"), "utf8"),
    readFile(join(app, "globals.css"), "utf8"),
  ]);

  await Promise.all([
    writeFile(join(app, "page.tsx"), page),
    writeFile(join(app, "layout.tsx"), cleanLayout(layout)),
    writeFile(join(app, "globals.css"), cleanGlobals(globals)),
    mkdir(join(destination, "src", "components", "ui"), { recursive: true }),
    mkdir(join(destination, "src", "lib"), { recursive: true }),
    ...demoAssets.map((asset) => rm(join(publicDirectory, asset), { force: true })),
  ]);
};
