import 'dotenv/config';
import { isStepCount } from 'ai';
import { createProvider, connectAuditTools } from './agent.js';

const withBrowser = process.argv.includes('--with-browser') || process.env.QA_WITH_BROWSER_MCP === 'true';
const clients = await connectAuditTools(withBrowser);
try {
  const provider = createProvider();
  if (provider.mode === 'offline-mcp') {
    console.error('No ANTHROPIC_API_KEY is configured; running the MCP read-only audits directly. No model was called.');
    for (const [name, run] of Object.entries(clients.tools)) {
      if (!['check_env_leaks', 'audit_wcag_buttons'].includes(name)) continue;
      const result = await run.execute?.({}, { toolCallId: name, messages: [] } as never);
      console.log(JSON.stringify({ tool: name, result }));
    }
  } else {
    const { createQaAgent } = await import('./agent.js');
    const agent = createQaAgent(provider.model, clients.tools);
    const result = await agent.generate({ prompt: 'Run the available read-only project audits. Summarize findings and propose a patch only if requested; never apply changes without explicit host approval.' });
    console.log(result.text);
    console.error(JSON.stringify({ event: 'agent-finished', steps: result.steps.length, stopWhen: isStepCount(20).name ?? '20-step bound' }));
  }
} finally {
  await Promise.all(clients.clients.map((client) => client.close()));
}
