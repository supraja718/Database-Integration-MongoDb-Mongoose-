import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import connectDB from './config/database.js';
import Task from './models/Task.js';
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  searchTasks,
  getPaginatedTasks
} from './controllers/taskController.js';
import errorHandler from './middleware/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, '../public');

app.use(express.json());
app.use(express.static(publicDir));

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/tasks', getTasks);
app.post('/tasks', createTask);
app.put('/tasks/:id', updateTask);
app.delete('/tasks/:id', deleteTask);
app.get('/tasks/search', searchTasks);
app.get('/tasks/paginated', getPaginatedTasks);

app.get('/tasks/seed', async (req, res) => {
  try {
    await Task.deleteMany({});
    const sampleTasks = [
      { text: 'Set up MongoDB Atlas cluster', completed: true },
      { text: 'Define Mongoose schema validation', completed: false },
      { text: 'Add pagination and search', completed: false }
    ];

    const createdTasks = await Task.insertMany(sampleTasks);
    res.status(201).json(createdTasks);
  } catch (error) {
    res.status(500).json({ error: 'Seed failed' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`TaskFlow API running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
