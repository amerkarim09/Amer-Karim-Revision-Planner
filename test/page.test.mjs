import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const lib = readFileSync(new URL("../lib.js", import.meta.url), "utf8");

test("the page loads the same library the tests run", () => {
  assert.match(html, /<script src="lib\.js"><\/script>/);
  assert.match(lib, /root\.PlanLib = api/);
  assert.match(html, /PlanLib\.plan\(/);
  assert.match(html, /Amer Karim/);
});