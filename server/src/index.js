import dotenv from 'dotenv';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';

dotenv.config();

const port = process.env.PORT || 5000;

await connectDB();

createApp().listen(port, () => {
  console.log(`FitForge API running on port ${port}`);
});
