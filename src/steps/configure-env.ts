import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const config = `import { createEnv } from "@t3-oss/env-nextjs";
import * as z from "zod";

export const env = createEnv({
  server: {
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  },
  client: {},
  experimental__runtimeEnv: {},
  emptyStringAsUndefined: true,
});
`;

export const configureEnv = async (destination: string) => {
  await writeFile(join(destination, "src", "env.ts"), config);
};
