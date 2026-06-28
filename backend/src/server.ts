import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env'), quiet: true });

import { createApp } from './app';
import { initSchema } from './db';
import { logger } from './utils/logger';

initSchema();

const app = createApp();
const port = Number(process.env.PORT) || 4000;

app.listen(port, () => {
  logger.info(`Fleet management backend listening on port ${port}`);
});
