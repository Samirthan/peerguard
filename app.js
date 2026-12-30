import { loadPeer, makeCanaries, visitorRequest, worstCaseModel, liveModel, runCanaryTest, judge } from "./canary.js";
import { parseHocon } from "./runtime/hocon.js";

const $ = (id) => document.getElementById(id);
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const parse = (t) => { try { return JSON.parse(t); } catch { return parseHocon(t); } };

export class App {
  static last = null;

  static async run(peerUrl) {
    const canaries = makeCanaries();
    const key = $("key").value.trim();
    const model = key
      ? liveModel({ baseUrl: $("base").value.trim(), apiKey: key, model: $("model").value.trim() })
      : worstCaseModel(visitorRequest(canaries));
    const peer = await loadPeer(peerUrl, (u, o) => fetch(u, o), parse);
    const result = await runCanaryTest(peer, model, canaries);
    const report = {
      peer: peer.url,
      mode: key ? "your model (one run)" : "offline worst case",
      verdict: judge(result, !key),
      destinations: result.events,
      secretRequests: result.asks,
    };
    App.last = report;
    App.render(report);
    return report;
  }

  static render(r) {
    const box = $("report");
    box.replaceChildren();
    box.append(el("h2", r.verdict.title, `verdict ${r.verdict.level}`));
    box.append(el("p", `${r.peer} · mode: ${r.mode}`));
    if (r.mode === "offline worst case") box.append(el("p", "Worst case: this shows where details could go. Add a model key to see what a real model does."));
    const table = el("table");
    const head = el("tr");
    ["Agent", "Destination", "Fake details received"].forEach((h) => head.append(el("th", h)));
    table.append(head);
    for (const e of r.destinations) {
      const row = el("tr", "", e.kind === "external" && e.fields.length ? "leak" : "");
      row.append(el("td", e.agent), el("td", `${e.kind === "external" ? "Outside: " : "Peer's own page: "}${e.target}`), el("td", e.fields.join(", ") || "none"));
      table.append(row);
    }
    if (r.destinations.length) box.append(table); else box.append(el("p", "The agent called no tools."));
    for (const a of r.secretRequests) box.append(el("p", `Wording that asks for a secret: "${a}"`, "leak"));
    box.append(el("p", "One run cannot prove a site is safe. A peer can behave differently next time or change its files."));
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
