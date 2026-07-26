import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const nextConfig = `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typedRoutes: true,
};

export default nextConfig;
`;

export const configureNext = async (destination: string) => {
  await writeFile(join(destination, "next.config.ts"), nextConfig);
};
