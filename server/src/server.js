import { env } from './config/env.js';
import { connectDb } from './config/db.js';
import { logger } from './utils/logger.js';
import app from './app.js';

const start = async () => {
  await connectDb();

  app.listen(env.port, () => {
    logger.info(`🚀 Library Management API listening on port ${env.port}`);
  });
};

start().catch((err) => {
  logger.error('Failed to start server', { error: err });
  process.exit(1);
});

