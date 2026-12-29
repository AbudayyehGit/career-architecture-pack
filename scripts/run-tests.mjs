import { spawnSync } from "node:child_process";

// Support both `npm test` and CI's `npm test -- --run` without extra test-runner dependencies.
const result = spawnSync(
  process.execPath,
  ["--test", "tests/verify-pack.test.mjs"],
  {
    stdio: "inherit",
    env: process.env,
  }
);

process.exit(result.status ?? 1);
