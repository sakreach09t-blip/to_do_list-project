const mongoose = require('mongoose');
const Task = require('../models/Task');

const fieldTypes = {
  title: 'string',
  description: 'string',
  completed: 'boolean',
};

function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function getTaskPayload(body, partial = false) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw badRequest('The request body must be a JSON object.');
  }

  const payload = {};

  for (const [field, type] of Object.entries(fieldTypes)) {
    if (!Object.prototype.hasOwnProperty.call(body, field)) {
      continue;
    }

    if (typeof body[field] !== type) {
      throw badRequest(`${field} must be a ${type}.`);
    }

    payload[field] = body[field];
  }

  if (!partial && !Object.prototype.hasOwnProperty.call(payload, 'title')) {
    throw badRequest('A task title is required.');
  }

  if (partial && Object.keys(payload).length === 0) {
    throw badRequest('Provide at least one valid task field to update.');
  }

  return payload;
}

function validateTaskId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw badRequest('The task ID is invalid.');
  }
}

async function getTasks(req, res) {
  const tasks = await Task.find().sort({ createdAt: -1 });
  res.json(tasks);
}

async function getTask(req, res) {
  validateTaskId(req.params.id);
  const task = await Task.findById(req.params.id);

  if (!task) {
    return res.status(404).json({ message: 'Task not found.' });
  }

  res.json(task);
}

async function createTask(req, res) {
  const payload = getTaskPayload(req.body);
  const task = await Task.create(payload);
  res.status(201).json(task);
}

async function updateTask(req, res) {
  validateTaskId(req.params.id);
  const payload = getTaskPayload(req.body, true);
  const task = await Task.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });

  if (!task) {
    return res.status(404).json({ message: 'Task not found.' });
  }

  res.json(task);
}

async function deleteTask(req, res) {
  validateTaskId(req.params.id);
  const task = await Task.findByIdAndDelete(req.params.id);

  if (!task) {
    return res.status(404).json({ message: 'Task not found.' });
  }

  res.status(204).end();
}

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask };