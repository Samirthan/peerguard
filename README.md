# PeerGuard

A canary test for agent sites: see where another site's agent would send your details, before you give it real ones.

## What it does
1. Loads a partner's public manifest and network file.
2. Runs its agents with a fake name, email, phone and card number.
3. Replaces every tool with a stub, so no partner tool is called.
4. Records which destinations received the fake details.

Without an AI key it shows the worst case (where details could go). With your own key it shows what that model did in one run.

## Also
- Fixed-rule scan of the published instructions, with quoted evidence.
- Change detection between your tests, using a SHA-256 fingerprint kept in your browser.
- Repeat runs (1, 3 or 5) with your own model, showing how often each leak happens.
- Downloadable Markdown report.
- Text quoted from a tested site is never passed to the PeerGuard assistant.

## How it differs
Many checkers read a partner's files and score them. PeerGuard runs the partner's agents with marked fake data and traces it. Related tools exist, such as Agent Crash Test (dry-runs a site's actions with a model that agrees to everything), so this is not a claim to be the only behaviour test.

## Limits
One run cannot prove safety. Partner page code and MCP servers are not run. Heavily encoded or split details can be missed. Secret-request wording is matched in English only.

## Run
    node <agentic-web>/skills/agentify-website/scripts/serve_site.mjs . --port 8080
    node --test "tests/*.test.mjs"

Publish the folder on any HTTPS static host that sends CORS headers. After editing peerguard.hocon, rebuild with build_network.mjs.

The runtime/ folder comes from cognizant-ai-labs/agentic-web (Apache-2.0).
