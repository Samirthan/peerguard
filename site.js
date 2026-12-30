const status = document.querySelector("#assistant-status");
try {
  const { boot } = await import("./runtime/index.js");
  const base = new URL("./", import.meta.url).href;
  await boot("#agent-app", { originUrl: base, sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", base).href });
  status.textContent = "Assistant loaded. Add your AI key in the model settings below to chat.";
} catch (error) {
  status.textContent = "The assistant could not load. The test above still works.";
  console.error(error);
}
