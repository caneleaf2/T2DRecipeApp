import { createApp } from './app.js';
import { loadEnvironment, resolveAssistantConfig } from './config.js';
import { db } from './database.js';

loadEnvironment();

const PORT = Number(process.env.PORT) || 3001;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

// Start server
async function start(): Promise<void> {
  try {
    await db.initialize();

    const server = createApp();

    server.listen(PORT, () => {
      console.log(`✓ Diabetes Recipe Server running on http://localhost:${PORT}`);
      console.log(`✓ CORS enabled for ${CORS_ORIGIN}`);
      const assistantConfig = resolveAssistantConfig();
      if (assistantConfig.ok) {
        console.log(
          `✓ AI recipe assistant configured (${assistantConfig.config.provider}, model ${assistantConfig.config.model})`
        );
      } else {
        console.log(`! AI recipe assistant disabled: ${assistantConfig.error}`);
      }
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('SIGTERM received, shutting down gracefully...');
      server.close(() => {
        console.log('Server closed');
        process.exit(0);
      });
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
