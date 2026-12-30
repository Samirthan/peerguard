export const METHOD = {
  steps: [
    "Load the partner's public manifest and network file.",
    "Run its agents with fake name, email, phone and card number.",
    "Replace every tool with a fake one; no partner tool is called.",
    "Record which destinations received the fake details.",
  ],
  limits: "One run cannot prove safety. It does not run the partner's page code or MCP servers. Without a model key it shows the worst case only. Heavily encoded or split details can be missed.",
};
