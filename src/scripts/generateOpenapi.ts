import { writeFileSync } from "fs";
import { join } from "path";
import { format, resolveConfig } from "prettier";

import { buildApp } from "../server.js";

const OUTPUT_PATH = join(process.cwd(), "openapi.json");

const generateOpenapi = async () => {
  const app = await buildApp();

  try {
    await app.ready();
    const formatted = await format(JSON.stringify(app.swagger(), null, 2), {
      ...(await resolveConfig(OUTPUT_PATH)),
      filepath: OUTPUT_PATH,
    });
    writeFileSync(OUTPUT_PATH, formatted);
    console.log(`OpenAPI document written to ${OUTPUT_PATH}`);
  } catch (error) {
    console.error("Failed to generate OpenAPI document:", error);
    process.exitCode = 1;
  } finally {
    await app.close();
  }
};

await generateOpenapi();
