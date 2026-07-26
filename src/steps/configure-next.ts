import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const nextConfig = `import type { NextConfig } from "next";
import { env } from "./src/env";

const nextConfig: NextConfig = {
  typedRoutes: true,
};

void env;

export default nextConfig;
`;

export const configureNext = async (destination: string) => {
  await writeFile(join(destination, "next.config.ts"), nextConfig);
};
