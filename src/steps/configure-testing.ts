import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const config = `import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
  },
});
`;

const setup = `import "@testing-library/jest-dom/vitest";
`;

export const configureTesting = async (destination: string) => {
  await Promise.all([
    writeFile(join(destination, "vitest.config.mts"), config),
    writeFile(join(destination, "vitest.setup.ts"), setup),
  ]);
};
