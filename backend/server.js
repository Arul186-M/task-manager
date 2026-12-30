const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

// Task schema
const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    done: { type: Boolean, default: false }
  },
  { timestamps: true }
);

const Task = mongoose.model('Task', taskSchema);

// Health check
app.get('/health', (req, res) =>
  res.json({ status: 'ok' })
);

// List all tasks
app.get('/tasks', async (req, res) => {
  const tasks = await Task.find().sort({ createdAt: -1 });
  res.json(tasks);
});

// Create a task
app.post('/tasks', async (req, res) => {
  const task = await Task.create({ title: req.body.title });
  res.status(201).json(task);
});

// Update a task
app.patch('/tasks/:id', async (req, res) => {
  const task = await Task.findByIdAndUpdate(
    req.params.id, req.body, { new: true }
  );
  res.json(task);
});

// Delete a task
app.delete('/tasks/:id', async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.status(204).send();
});

// Connect to MongoDB before starting the API
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () =>
      console.log(`Backend listening on port ${PORT}`)
    );
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });