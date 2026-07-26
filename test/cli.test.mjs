import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";

const run = (...args) =>
  spawnSync(process.execPath, ["dist/cli.js", ...args], { encoding: "utf8" });

test("--help shows usage", () => {
  const result = run("--help");

  assert.equal(result.status, 0);
  assert.match(result.stdout, /floe/);
  assert.match(result.stdout, /<project-name>/);
});

test("--version shows the package version", () => {
  const result = run("--version");

  assert.equal(result.status, 0);
  assert.equal(result.stdout.trim(), "0.2.0");
});

test("invalid names fail before generation", () => {
  const result = run("Invalid Name");

  assert.equal(result.status, 1);
  assert.match(result.stdout + result.stderr, /Invalid project name/);
});
