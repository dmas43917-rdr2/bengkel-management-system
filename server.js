import 'dotenv/config';

import pool from './src/shared/infrastructure/database/postgres.js';
import Container from './src/bootstrap/container.js';
import createApp from './src/app.js';

const PORT = process.env.PORT || 3000;

const container = new Container(pool);

const app = createApp(container);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});