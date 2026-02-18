const express = require("express");
const app = express();

app.use(express.json());

// =====================
// In-memory data store
// =====================
let tasks = [];

// next id helper
const getNextId = () => {
  if (tasks.length === 0) return 1;
  const maxId = Math.max(...tasks.map((t) => t.id));
  return maxId + 1;
};

// create task helper
const createTask = ({ title, description, priority }) => {
  return {
    id: getNextId(),
    title,
    description,
    status: "pending",
    priority,
    createdAt: new Date().toISOString(),
  };
};

// find by id helper
const findTaskById = (id) => tasks.find((t) => t.id === id) || null;

// filter by status helper (ES6 array method)
const filterTasksByStatus = (status) => tasks.filter((t) => t.status === status);

// update helper (spread operator)
const updateTask = (id, updates) => {
  const existing = findTaskById(id);
  if (!existing) return null;
  return { ...existing, ...updates };
};

// =====================
// Routes
// =====================

// GET /tasks  (optional: ?status=pending)
app.get("/tasks", (req, res) => {
  const { status } = req.query;
  const data = status ? filterTasksByStatus(status) : tasks;

  return res.status(200).json({
    success: true,
    count: data.length,
    data,
  });
});

// GET /tasks/:id
app.get("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const task = findTaskById(id);

  if (!task) {
    return res.status(404).json({ success: false, message: "Task not found" });
  }

  return res.status(200).json({ success: true, data: task });
});

// POST /tasks
app.post("/tasks", (req, res) => {
  const { title, description, priority } = req.body;

  if (!title || !description) {
    return res.status(400).json({
      success: false,
      message: "Title and description are required",
    });
  }

  const newTask = createTask({ title, description, priority });
  tasks.push(newTask);

  return res.status(201).json({ success: true, data: newTask });
});

// PUT /tasks/:id  (full update)
app.put("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const existing = findTaskById(id);

  if (!existing) {
    return res.status(404).json({ success: false, message: "Task not found" });
  }

  const { title, description, status, priority } = req.body;

  // Full update: require all fields
  if (!title || !description || !status || !priority) {
    return res.status(400).json({
      success: false,
      message: "title, description, status, and priority are required",
    });
  }

  const updated = updateTask(id, { title, description, status, priority });
  tasks = tasks.map((t) => (t.id === id ? updated : t));

  return res.status(200).json({ success: true, data: updated });
});

// DELETE /tasks/:id
app.delete("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const existing = findTaskById(id);

  if (!existing) {
    return res.status(404).json({ success: false, message: "Task not found" });
  }

  tasks = tasks.filter((t) => t.id !== id);

  return res.status(200).json({ success: true, message: "Task deleted" });
});

// root
app.get("/", (req, res) => {
  res.json({ message: "Task Management API is running" });
});

app.listen(4000, () => {
  console.log("Server running on http://localhost:4000");
});
