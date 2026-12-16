import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { createAccount } from "genlayer-js";
import assert from "node:assert/strict";
import { connect, guard, read, final, testFees } from "./network.js";
const deploy = process.argv.includes("--deploy");
const file = "evidence.json";
const log = existsSync(file) ? JSON.parse(readFileSync(file)) : { cases: [] };
const save = () => writeFileSync(file, JSON.stringify(log, null, 2) + "\n");
const account = createAccount();
const client = connect(account);
const code = readFileSync("cuefall.py");
const digest = (x) => createHash("sha256").update(x).digest("hex");
await guard(client);
if (!log.hash && deploy) {
  log.hash = await client.deployContract({
    fees: await testFees(client),
    code,
    args: [],
    leaderOnly: false,
  });
  log.sha256 = digest(code);
  save();
}
assert(log.hash);
console.log(log.hash);
const tx = await final(client, log.hash);
const address =
  tx.data?.contract_address ??
  tx.txDataDecoded?.contractAddress ??
  tx.to_address;
assert.equal(digest(await client.getContractCode(address)), digest(code));
assert.equal(log.sha256, digest(code));
if (log.address) assert.equal(log.address, address);
log.address = address;
if (deploy) save();
const facts = ["Doors open at 18:00", "Entry is through Gate B"];
const samples = [
  [
    "REDUNDANT",
    [
      "Doors open at 18:00. Enter through Gate B.",
      "Use Gate B for entry. Doors open at 6 pm.",
    ],
  ],
  [
    "CONFLICT",
    [
      "Doors open at 18:00. Enter through Gate B.",
      "Doors open at 19:00. Enter through Gate B.",
    ],
  ],
];
for (const [tag, channels] of samples) {
  const source = { facts, channels };
  let row = log.cases.find((x) => x.tag === tag);
  if (!row && deploy) {
    await guard(client);
    const hash = await client.writeContract({
      fees: await testFees(client),
      address,
      functionName: "publish",
      args: [tag, JSON.stringify(source)],
      leaderOnly: false,
    });
    row = { tag, hash, key: account.address.toLowerCase() + "/" + tag };
    log.cases.push(row);
    save();
  }
  assert(row);
  console.log(row.hash);
  const receipt = await final(client, row.hash);
  assert.equal(receipt.to_address.toLowerCase(), address.toLowerCase());
  assert.equal(row.key, receipt.from_address.toLowerCase() + "/" + tag);
  const report = await read(client, address, row.key);
  assert.deepEqual(report.source, source);
  assert.equal(report.analysis.status, tag);
  assert.deepEqual(report.analysis.cuts, tag === "CONFLICT" ? [[0]] : [[0, 1]]);
  assert.equal(report.analysis.minimum, tag === "CONFLICT" ? 1 : 2);
  assert.deepEqual(report.analysis.matrix, [
    [1, tag === "CONFLICT" ? -1 : 1],
    [1, 1],
  ]);
  if (deploy) {
    row.report = report;
    save();
  }
  assert.deepEqual(report, row.report);
  console.log(report.analysis);
}
