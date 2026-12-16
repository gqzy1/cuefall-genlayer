import assert from "node:assert/strict";
import { createAccount } from "genlayer-js";
import { readFileSync } from "node:fs";
import { connect, final, read } from "./network.js";

const { address } = JSON.parse(readFileSync("evidence.json"));
const client = connect(createAccount());
const hash = "0x8a398b1e8f3e3fd7511a3b0ac96b3e1ce8048db698d6f02d627a5d1efb30441c";
const receipt = await final(client, hash);
assert.equal(receipt.to_address.toLowerCase(), address.toLowerCase());
const key = receipt.from_address.toLowerCase() + "/mxqdz3zk";
const report = await read(client, address, key);
assert.deepEqual(report.analysis, {
  status: "FRAGILE",
  cuts: [[0]],
  matrix: [[1, 1], [1, 0]],
  minimum: 1,
});
console.log({ key, hash, report });
