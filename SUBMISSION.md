# Devpost text

**Name:** PeerGuard
**Tagline:** Give an agent fake details and watch where they go.

**Problem.** An agentic site can call another site's agents. A visitor cannot easily tell what that other agent will do with a name, email or card number.

**What it does.** PeerGuard loads another site's published agent network, runs it with fake details and dummy tools, and shows which destinations received them. It also scans the instructions for hidden characters and risky wording, notices file changes between your tests, repeats runs with your own model and saves a report.

**How it uses the open agentic web.** It reads agent-manifest.json and network files as the spec describes, publishes its own Neuro SAN network, runs in the browser, lets visitors bring their own key, and shares a method description that other sites can call.

**What makes it different.** It tests behaviour with marked fake data, not only file rules. Related tools exist; this does not claim to be the only behaviour test.

**Limits.** One run cannot prove safety. Partner page code and MCP servers are not run. Without a key it shows the worst case only.

**Credit.** The browser runtime comes from cognizant-ai-labs/agentic-web (Apache-2.0).

# Video script (under 2 minutes, in your own voice)

- 0:00 "I'm Samirthan, a cybersecurity student from Sri Lanka. Before my agent talks to another site's agent, I want to know where my details go."
- 0:20 Run the well-behaved demo. "Fake name, email, phone and card. No leak seen in this run."
- 0:40 Run the bad demo. "Here the details could reach an outside address, and this is the instruction that asks for it."
- 1:05 Run the hidden-instructions demo. "It hides characters and asks for a card number."
- 1:25 Download the report. Show the assistant panel.
- 1:40 "It cannot prove a site is safe. It shows what one test saw, before you share anything real."
