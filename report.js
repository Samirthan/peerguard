const cell = (s) => String(s).replace(/[|\r\n`<>[\]]/g, " ");

export function toMarkdown(r) {
  return [
    "# PeerGuard report", "",
    `- Site: ${cell(r.peer)}`, `- Tested: ${r.testedAt}`, `- Mode: ${r.mode}, ${r.runs} run(s)`,
    `- Verdict: ${r.verdict.title}`, `- Files: ${r.change.status}`, `- Fingerprint (SHA-256): ${r.fingerprint}`, "",
    "## Where the fake details went", "",
    ...(r.destinations.length ? ["| Agent | Destination | Fields | Runs |", "|---|---|---|---|",
      ...r.destinations.map((d) => `| ${cell(d.agent)} | ${d.kind === "external" ? "Outside: " : "Own page: "}${cell(d.target)} | ${d.fields.join(", ") || "none"} | ${d.seen}/${r.runs} |`)] : ["No tools were called."]),
    "", "## Warning signs in the files", "",
    ...(r.findings.length ? r.findings.map((f) => `- ${f.level}: ${f.text} (${cell(f.where)}): "${cell(f.quote)}"`) : ["None matched."]),
    "", "These results cannot prove that a site is safe.", "",
  ].join("\n");
}

/** What our own assistant may see: no text copied from the tested site's instructions. */
export function forAssistant(r) {
  if (!r?.verdict) return r;
  const { findings, secretRequests, ...rest } = r;
  return { ...rest, findings: findings.map(({ rule, level, text }) => ({ rule, level, text })), secretRequestCount: secretRequests.length };
}
