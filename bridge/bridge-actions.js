import { METHOD } from "../method.js";

export function registerActions(actions) {
  actions.register({
    name: "get_canary_method",
    description: "Read how the PeerGuard canary test works and its limits. To test a site, the visitor opens PeerGuard.",
    effect: "read",
    availability: "bridge",
    callerOrigins: ["*"],
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => METHOD,
  });
}
