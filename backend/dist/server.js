"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const db_1 = require("./config/db");
const env_1 = require("./config/env");
async function bootstrap() {
    await (0, db_1.connectDatabase)();
    const app = (0, app_1.createApp)();
    app.listen(env_1.env.port, () => {
        console.log(`[server] AgentGuard API running on http://localhost:${env_1.env.port}`);
        console.log(`[ai] Risk summary mode: ${env_1.env.geminiApiKey ? `Gemini (${env_1.env.geminiModel})` : 'Deterministic fallback (GEMINI_API_KEY not set)'}`);
    });
}
bootstrap().catch((err) => {
    console.error('[fatal] Failed to start server:', err);
    process.exit(1);
});
//# sourceMappingURL=server.js.map