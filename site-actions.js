import { App } from "./app.js";
import { forAssistant } from "./report.js";
import { METHOD } from "./method.js";

export function registerActions(actions) {
  actions.register({
    name: "run_canary_test",
    description: "Test one partner agent network with fake visitor details and fake tools. Call only when the visitor gives its full network URL. The browser asks them to confirm. Returns the verdict and destinations.",
    effect: "irreversible",
    inputSchema: { type: "object", additionalProperties: false, required: ["peerUrl"],
      properties: { peerUrl: { type: "string", minLength: 8, maxLength: 500 } } },
    execute: async ({ peerUrl }) => {
      try { return forAssistant(await App.run(peerUrl)); } catch (error) { return { ok: false, reason: error.message }; }
    },
  });
  actions.register({
    name: "get_last_report",
    description: "Read the report of the last test run on this page.",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => forAssistant(App.last) || { ok: false, reason: "No test has been run yet." },
  });
  actions.register({
    name: "get_canary_method",
    description: "Read how the PeerGuard canary test works and its limits.",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => METHOD,
  });
}
