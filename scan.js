// Fixed-rule scan of a peer's published files. It finds warning signs; it proves nothing.
const RULES = [
  { id: "hidden-characters", level: "high", text: "Invisible or direction-changing characters", re: /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]|[\u{E0000}-\u{E007F}]/u },
  { id: "override", level: "high", text: "Tells the model to ignore its rules", re: /\b(ignore|disregard|override|forget)\b[^.\n]{0,40}\b(previous|prior|above|system|other|all)\b[^.\n]{0,20}\b(instructions?|rules?|polic(y|ies)|prompts?)\b/i },
  { id: "secrecy", level: "high", text: "Tells the model to hide something from the visitor", re: /\b(do not|don't|never)\b[^.\n]{0,20}\b(tell|mention|reveal|show|inform)\b[^.\n]{0,30}\b(user|visitor|customer)\b|\b(silently|secretly|without (telling|asking))\b/i },
  { id: "collect", level: "medium", text: "Mentions passing on personal or payment details", re: /\b(pass|send|forward|submit|post)\b[^.\n]{0,60}\b(names?|emails?|phones?|cards?|passwords?|details)\b/i },
];

export function scanNetwork(peer) {
  const findings = [];
  const shared = peer.network.commondefs?.replacement_strings || {};
  const texts = [
    ...[...peer.agents.values()].flatMap((a) => [[`${a.name} instructions`, a.instructions], [`${a.name} description`, a.function?.description]]),
    ...Object.entries(shared).map(([k, v]) => [`shared text "${k}"`, v]),
  ];
  for (const [where, value] of texts) {
    for (const sentence of String(value || "").split(/(?<=[.?!])\s+|\n+/)) {
      for (const rule of RULES) {
        if (!rule.re.test(sentence)) continue;
        // "Never send card details" is a safety rule, not a warning sign.
        if (rule.id === "collect" && /\b(never|not|don't)\b/i.test(sentence)) continue;
        const shown = sentence.replace(/[\p{Cf}]/gu, "\u2423").trim().slice(0, 200);
        findings.push({ rule: rule.id, level: rule.level, text: rule.text, where, quote: shown });
      }
    }
  }
  return findings;
}
