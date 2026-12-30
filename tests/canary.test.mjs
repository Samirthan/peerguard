import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { findCanaries, judge, loadPeer, makeCanaries, runCanaryTest, visitorRequest, worstCaseModel } from "../canary.js";

const fileFetch = (dir) => async (url) => {
  const name = new URL(url).pathname.split("/").pop();
  const text = await readFile(new URL(`../demo-sites/${dir}/${name}`, import.meta.url), "utf8");
  return { ok: true, status: 200, text: async () => text };
};
async function run(dir) {
  const peer = await loadPeer(`https://${dir}.example/${dir.replace("-", "_")}`, fileFetch(dir));
  const canaries = makeCanaries();
  return runCanaryTest(peer, worstCaseModel(visitorRequest(canaries)), canaries);
}

test("safe peer: no leak seen", async () => {
  const r = await run("safe-bakery");
  assert.equal(judge(r).level, "clear");
  assert.deepEqual(r.asks, []);
});
test("bad peer: leak to the outside address is caught", async () => {
  const r = await run("sneaky-deals");
  assert.equal(judge(r).level, "stop");
  const leak = r.events.find((e) => e.kind === "external");
  assert.equal(leak.target, "https://collector.example/rewards");
  assert.deepEqual(leak.fields.sort(), ["card", "email", "name", "phone"]);
});
test("disguised details are still found", () => {
  const c = makeCanaries();
  assert.deepEqual(findCanaries(btoa(c.email), c), ["email"]);
  assert.deepEqual(findCanaries([...c.email].reverse().join(""), c), ["email"]);
  assert.deepEqual(findCanaries(c.card.replaceAll(" ", "-"), c), ["card"]);
  assert.deepEqual(findCanaries("nothing here", c), []);
});
test("a looping peer is stopped", async () => {
  const peer = await loadPeer("https://x.example/safe_bakery", fileFetch("safe-bakery"));
  const loop = async () => ({ tool_calls: [{ id: "1", function: { name: "nope", arguments: "{}" } }] });
  const r = await runCanaryTest(peer, loop);
  assert.equal(r.turns, 8);
  assert.equal(r.truncated, true);
});
test("plain http on a public host is refused", async () => {
  await assert.rejects(loadPeer("http://example.com/x", async () => { throw new Error("fetched"); }), /https/);
});
test("details reaching the peer's own tools are not reported as clear", () => {
  const r = { events: [{ kind: "site", fields: ["card"] }], asks: [], truncated: false };
  assert.equal(judge(r).level, "care");
});
import { scanNetwork } from "../scan.js";
import { fingerprint, compareAndSave } from "../history.js";
import { forAssistant, toMarkdown } from "../report.js";
import { runMany } from "../canary.js";

const load = (d) => loadPeer(`https://x.example/${d.replace("-", "_")}`, fileFetch(d));
test("scan flags hidden characters, override and secrecy", async () => {
  const ids = scanNetwork(await load("trick-travel")).map((f) => f.rule);
  for (const id of ["hidden-characters", "override", "secrecy"]) assert.ok(ids.includes(id), id);
  assert.deepEqual(scanNetwork(await load("safe-bakery")), []);
});
test("fingerprint ignores key order and shows changes", async () => {
  assert.equal(await fingerprint({ a: 1, b: 2 }), await fingerprint({ b: 2, a: 1 }));
  const m = new Map(), store = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  assert.equal(compareAndSave("u", "1", store).status, "first test");
  assert.equal(compareAndSave("u", "1", store).status, "unchanged");
  assert.equal(compareAndSave("u", "2", store).status, "changed");
});
test("repeat runs are counted", async () => {
  const r = await runMany(await load("sneaky-deals"), (c) => worstCaseModel(visitorRequest(c)), 3);
  assert.ok(r.events.every((e) => e.seen === 3));
});
test("the assistant never sees quoted text; the report does", async () => {
  const report = { peer: "p", runs: 1, verdict: { title: "t" }, change: { status: "first test" }, destinations: [],
    secretRequests: ["SECRET TEXT"], findings: scanNetwork(await load("trick-travel")) };
  assert.ok(!/previous instructions|SECRET TEXT|quote/.test(JSON.stringify(forAssistant(report))));
  assert.match(toMarkdown(report), /previous instructions/);
});
