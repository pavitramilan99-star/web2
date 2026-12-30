import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) });

const { default: app } = await import('./src/app.js');

// Vercel runs the exported Express app as a function.
if (!process.env.VERCEL) {
  const port = process.env.PORT || 5000;
  const host = process.env.HOST || '0.0.0.0';
  const server = app.listen(port, host, () => {
    console.log(`Pavitra Milan API listening on ${host}:${port}`);
  });

  process.on('SIGTERM', () => {
    server.close(() => process.exit(0));
  });

  process.on('unhandledRejection', (error) => {
    console.error('Unhandled rejection:', error);
    server.close(() => process.exit(1));
  });
}

export default app;
