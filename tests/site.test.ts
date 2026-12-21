import assert from "node:assert/strict";
import test from "node:test";
import { localTwins } from "../lib/site";

test("locally, localhost and 127.0.0.1 are the same origin", () => {
  const vercel = process.env.VERCEL;
  delete process.env.VERCEL;
  try {
    assert.deepEqual(localTwins("http://localhost:3000"), [
      "http://127.0.0.1:3000",
    ]);
    assert.deepEqual(localTwins("http://127.0.0.1:3000"), [
      "http://localhost:3000",
    ]);
    assert.deepEqual(localTwins("https://linkup.example"), []);
    process.env.VERCEL = "1";
    assert.deepEqual(localTwins("http://localhost:3000"), []);
  } finally {
    if (vercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = vercel;
  }
});
