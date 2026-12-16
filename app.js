import { createAccount } from "genlayer-js";
import { connect, read, final, testFees } from "./network.js";
import evidence from "./evidence.json";

const el = (id) => document.getElementById(id);
const client = connect(createAccount());
const address = evidence.address;
const lines = (id) =>
  el(id)
    .value.split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
function add(parent, type, text) {
  const node = document.createElement(type);
  node.textContent = text;
  parent.append(node);
  return node;
}
function show({ source, analysis }, active = source.channels.map(() => true)) {
  const stage = el("stage");
  stage.replaceChildren();
  add(
    stage,
    "small",
    "FINALIZED / " +
      analysis.status +
      " · " +
      analysis.minimum +
      " minimum supporting feeds",
  );
  add(stage, "p", "Toggle feeds to simulate an outage");
  source.channels.forEach((text, i) => {
    const button = add(stage, "button", "Feed " + (i + 1));
    button.setAttribute("aria-pressed", active[i]);
    button.onclick = () => {
      active[i] = !active[i];
      show({ source, analysis }, active);
    };
  });
  analysis.matrix.forEach((row, j) => {
    const line = add(stage, "div", "");
    line.className = "row";
    const live = row.filter((_, i) => active[i]);
    const state = live.includes(-1)
      ? "Conflict"
      : live.includes(1)
        ? "Heard"
        : "Lost";
    row.forEach((v, i) => {
      add(line, "i", ["×", "·", "✓"][v + 1]).className = active[i]
        ? ["n", "", "y"][v + 1]
        : "off";
    });
    add(line, "span", state + " — " + source.facts[j]);
  });
  add(
    stage,
    "p",
    "Minimal outages causing loss of support: " +
      analysis.cuts
        .map((c) => c.map((i) => i + 1).join(" + ") || "already missing")
        .join(" or "),
  );
  const details = add(stage, "details", "");
  add(details, "summary", "Original channel texts");
  source.channels.forEach((text, i) => add(details, "p", i + 1 + " / " + text));
}
const progress = (text) => (el("phase").textContent = text);
async function run(write) {
  const buttons = [el("publish"), el("load"), ...el("cases").children];
  buttons.forEach((b) => (b.disabled = true));
  el("tx").textContent = "";
  el("stage").replaceChildren();
  try {
    if (!address) throw Error("Deployment unavailable");
    if (write) {
      const facts = lines("facts"),
        channels = lines("channels");
      if (
        !facts.length ||
        facts.length > 6 ||
        channels.length < 2 ||
        channels.length > 5
      )
        throw Error("Use 1–6 facts and 2–5 channels");
      const tag = Date.now().toString(36);
      progress("Requesting Studio test credits…");
      const fees = await testFees(client);
      progress("Signing and broadcasting…");
      const hash = await client.writeContract({
        fees,
        address,
        functionName: "publish",
        args: [tag, JSON.stringify({ facts, channels })],
        leaderOnly: false,
      });
      el("key").value = client.account.address.toLowerCase() + "/" + tag;
      el("tx").href = "https://explorer-studio.genlayer.com/tx/" + hash;
      el("tx").textContent = "View transaction ↗";
      await final(client, hash, progress);
    }
    progress("Reading finalized state…");
    show(await read(client, address, el("key").value.trim()));
    progress("Finalized report loaded");
  } catch (error) {
    progress(error.message.slice(0, 220));
  } finally {
    buttons.forEach((b) => (b.disabled = false));
  }
}
function select(row) {
  el("key").value = row.key;
  for (const field of ["facts", "channels"])
    el(field).value = row.report.source[field].join("\n");
  run(false);
}
for (const row of evidence.cases.filter((row) => row.report))
  add(el("cases"), "button", row.tag).onclick = () => select(row);
el("publish").onclick = () => run(true);
el("load").onclick = () => run(false);
if (evidence.cases[0]?.report) select(evidence.cases[0]);
