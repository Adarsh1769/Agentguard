import { createApp } from './app';
import { connectDatabase } from './config/db';
import { env } from './config/env';

async function bootstrap() {
  await connectDatabase();
  const app = createApp();

  app.listen(env.port, () => {
    console.log(`[server] AgentGuard API running on http://localhost:${env.port}`);
    console.log(
      `[ai] Risk summary mode: ${env.geminiApiKey ? `Gemini (${env.geminiModel})` : 'Deterministic fallback (GEMINI_API_KEY not set)'}`
    );
  });
}

bootstrap().catch((err) => {
  console.error('[fatal] Failed to start server:', err);
  process.exit(1);
});
