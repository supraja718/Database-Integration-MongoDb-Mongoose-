import Task from '../models/Task.js';

const handleDBError = (res, error) => {
  if (error.name === 'ValidationError') {
    return res.status(400).json({ error: error.message });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid task id format' });
  }

  console.error('Database operation failed:', error);
  return res.status(500).json({ error: 'Database operation failed' });
};

export const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 }).lean();
    res.status(200).json(tasks);
  } catch (error) {
    handleDBError(res, error);
  }
};

export const createTask = async (req, res) => {
  try {
    const task = new Task({ text: req.body.text });
    const savedTask = await task.save();
    res.status(201).json(savedTask);
  } catch (error) {
    handleDBError(res, error);
  }
};

export const updateTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      {
        text: req.body.text,
        completed: req.body.completed,
        lastModified: Date.now()
      },
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.status(200).json(task);
  } catch (error) {
    handleDBError(res, error);
  }
};

export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.status(204).end();
  } catch (error) {
    handleDBError(res, error);
  }
};

export const searchTasks = async (req, res) => {
  try {
    const query = req.query.q;

    if (!query) {
      return res.status(200).json([]);
    }

    const results = await Task.find(
      { $text: { $search: query } },
      { score: { $meta: 'textScore' } }
    )
      .sort({ score: { $meta: 'textScore' } })
      .limit(10);

    res.status(200).json(results);
  } catch (error) {
    handleDBError(res, error);
  }
};

export const getPaginatedTasks = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const [tasks, count] = await Promise.all([
      Task.find().skip(skip).limit(limit).sort({ createdAt: -1 }),
      Task.countDocuments()
    ]);

    res.status(200).json({
      tasks,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalTasks: count
    });
  } catch (error) {
    handleDBError(res, error);
  }
};
