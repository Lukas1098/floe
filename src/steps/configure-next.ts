import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const nextConfig = `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typedRoutes: true,
};

export default nextConfig;
`;

export const configureNext = async (destination: string) => {
  await Promise.all([
    writeFile(join(destination, "next.config.ts"), nextConfig),
    mkdir(join(destination, "src", "components"), { recursive: true }),
    mkdir(join(destination, "src", "lib"), { recursive: true }),
  ]);
};
