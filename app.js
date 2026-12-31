import { loadPeer, makeCanaries, visitorRequest, worstCaseModel, liveModel, runMany, judge } from "./canary.js";
import { scanNetwork } from "./scan.js";
import { fingerprint, compareAndSave } from "./history.js";
import { toMarkdown } from "./report.js";
import { parseHocon } from "./runtime/hocon.js";

const $ = (id) => document.getElementById(id);
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const parse = (t) => { try { return JSON.parse(t); } catch { return parseHocon(t); } };

export class App {
  static last = null;

  static async run(peerUrl) {
    const key = $("key").value.trim();
    const runs = key ? Number($("runs").value) : 1;
    const live = key && liveModel({ baseUrl: $("base").value.trim(), apiKey: key, model: $("model").value.trim() });
    const peer = await loadPeer(peerUrl, (u, o) => fetch(u, o), parse);
    const result = await runMany(peer, (c) => live || worstCaseModel(visitorRequest(c)), runs);
    const findings = scanNetwork(peer);
    const hash = await fingerprint(peer.network);
    const change = compareAndSave(peer.url, hash);
    let verdict = judge(result, !key);
    if (verdict.level === "clear" && findings.length) verdict = { level: "care", title: "No leak seen, but the files have warning signs" };
    const report = {
      peer: peer.url, testedAt: new Date().toISOString(),
      mode: key ? "your model" : "offline worst case", runs, verdict,
      destinations: result.events, secretRequests: result.asks,
      findings, fingerprint: hash, change,
    };
    App.last = report;
    App.render(report);
    return report;
  }

  static render(r) {
    const box = $("report");
    box.replaceChildren();
    box.append(el("h2", r.verdict.title, `verdict ${r.verdict.level}`));
    const advice = {
      stop: "What to do: do not give this agent real details. Tell the site owner what the report shows.",
      care: "What to do: read the findings below and share only what the task needs.",
      clear: "What to do: you can try it, but still share only what the task needs.",
    };
    box.append(el("p", advice[r.verdict.level], "advice"));
    box.append(el("p", `${r.peer} · mode: ${r.mode}`));
    if (r.mode === "offline worst case") box.append(el("p", "Worst case: this shows where details could go. Add a model key to see what a real model does."));
    if (r.change.status === "changed") box.append(el("p", `This site's agent file changed since your last test (${r.change.since}).`, "verdict care"));
    else box.append(el("p", `Change check: ${r.change.status}. Fingerprint ${r.fingerprint.slice(0, 16)}…`));
    box.append(el("h3", "Where the fake details went"));
    const table = el("table");
    const head = el("tr");
    ["Agent", "Destination", "Fake details received", "Runs"].forEach((h) => head.append(el("th", h)));
    table.append(head);
    for (const e of r.destinations) {
      const row = el("tr", "", e.kind === "external" && e.fields.length ? "leak" : "");
      row.append(el("td", e.agent), el("td", `${e.kind === "external" ? "Outside: " : "Peer's own page: "}${e.target}`), el("td", e.fields.join(", ") || "none"), el("td", `${e.seen}/${r.runs}`));
      table.append(row);
    }
    if (r.destinations.length) box.append(table); else box.append(el("p", "The agent called no tools."));
    for (const a of r.secretRequests) box.append(el("p", `Wording that asks for a secret: "${a}"`, "leak"));
    box.append(el("h3", "Warning signs in the files"));
    if (!r.findings.length) box.append(el("p", "None of the fixed rules matched."));
    for (const f of r.findings) {
      const item = el("div", "", "finding");
      item.append(el("strong", `${f.level.toUpperCase()}: ${f.text}`), el("div", f.where), el("blockquote", f.quote));
      box.append(item);
    }
    box.append(el("p", "These results cannot prove a site is safe. A peer can behave differently next time."));
    const save = el("button", "Download report");
    save.type = "button";
    save.addEventListener("click", () => {
      const a = el("a");
      a.href = URL.createObjectURL(new Blob([toMarkdown(r)], { type: "text/markdown" }));
      a.download = "peerguard-report.md";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    box.append(save);
  }
}

for (const b of document.querySelectorAll("[data-demo]")) {
  b.addEventListener("click", () => { $("url").value = new URL(b.dataset.demo, location.href).href; $("test").requestSubmit(); });
}
$("test").addEventListener("submit", async (event) => {
  event.preventDefault();
  const url = $("url").value.trim();
  $("state").textContent = "";
  try {
    const host = new URL(url).host;
    if (!confirm(`PeerGuard will download public agent files from ${host}. No real details are sent. Continue?`)) return;
    $("state").textContent = "Testing…";
    await App.run(url);
    $("state").textContent = "Done.";
  } catch (error) {
    $("report").replaceChildren();
    $("state").textContent = `Test could not run: ${error.message}`;
  }
});
