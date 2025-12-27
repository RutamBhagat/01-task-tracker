import {
  intro,
  outro,
  select,
  isCancel,
  cancel,
  text,
  spinner,
  autocomplete,
  log,
} from "@clack/prompts";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { TaskStatus } from "../../prisma/generated/prisma/enums";

async function addTask() {
  const description = await text({
    message: "Enter task description",
    placeholder: "Buy groceries",
    validate: (value) => {
      const descriptionSchema = z
        .string()
        .trim()
        .min(1, "Description is required.");
      const result = descriptionSchema.safeParse(value);
      return result.success ? undefined : result.error.issues[0]?.message;
    },
  });

  if (isCancel(description)) {
    cancel("Operation cancelled.");
    return;
  }

  const spin = spinner();
  spin.start("Adding task...");
  try {
    await prisma.task.create({
      data: { description },
    });
    spin.stop("Task added successfully.");
  } catch (error) {
    spin.stop("Failed to add task.");
    cancel("Failed to add task.");
  }
}

async function updateTask() {
  const allTasks = await prisma.task.findMany();

  if (allTasks.length === 0) {
    cancel("No tasks found.");
    return;
  }

  const task = await autocomplete({
    message: "Select task to update",
    options: allTasks.map((task) => ({
      value: task.id,
      label: task.description,
    })),
  });

  if (isCancel(task)) {
    cancel("Operation cancelled.");
    return;
  }

  const description = await text({
    message: "Enter new task description",
    placeholder: "Buy groceries",
    validate: (value) => {
      const descriptionSchema = z
        .string()
        .trim()
        .min(1, "Description is required.");
      const result = descriptionSchema.safeParse(value);
      return result.success ? undefined : result.error.issues[0]?.message;
    },
  });

  if (isCancel(description)) {
    cancel("Operation cancelled.");
    return;
  }

  const spin = spinner();
  spin.start("Updating task...");
  try {
    await prisma.task.update({
      where: { id: task },
      data: { description },
    });
    spin.stop("Task updated successfully.");
  } catch (error) {
    spin.stop("Failed to update task.");
    cancel("Failed to update task.");
  }
}

async function listTasks() {
  const filteredTasks = await select({
    message: "Select task to list",
    options: [
      { value: TaskStatus.TODO, label: "To do tasks" },
      { value: TaskStatus.IN_PROGRESS, label: "In progress tasks" },
      { value: TaskStatus.DONE, label: "Done tasks" },
      { value: undefined, label: "All tasks" },
    ],
  });

  if (isCancel(filteredTasks)) {
    cancel("Operation cancelled.");
    return;
  }

  const tasks = await prisma.task.findMany({
    where: { status: filteredTasks },
  });

  if (tasks.length === 0) {
    cancel("No tasks found.");
    return;
  }

  tasks.forEach((task) => {
    if (task.status === TaskStatus.DONE) {
      log.success(`# ${task.id} - ${task.description} [${task.status}]`);
    } else if (task.status === TaskStatus.IN_PROGRESS) {
      log.warn(`# ${task.id} - ${task.description} [${task.status}]`);
    } else {
      log.info(`# ${task.id} - ${task.description} [${task.status}]`);
    }
  });
}

async function deleteTask() {
  const allTasks = await prisma.task.findMany();

  if (allTasks.length === 0) {
    cancel("No tasks found.");
    return;
  }

  const task = await autocomplete({
    message: "Select task to delete",
    options: allTasks.map((task) => ({
      value: task.id,
      label: task.description,
    })),
  });

  if (isCancel(task)) {
    cancel("Operation cancelled.");
    return;
  }

  const spin = spinner();
  spin.start("Deleting task...");
  try {
    await prisma.task.delete({
      where: { id: task },
    });
    spin.stop("Task deleted successfully.");
  } catch (error) {
    spin.stop("Failed to delete task.");
    cancel("Failed to delete task. " + error);
  }
}

async function markTask() {
  const allTasks = await prisma.task.findMany();
  if (allTasks.length === 0) {
    cancel("No tasks found.");
    return;
  }

  const task = await autocomplete({
    message: "Select task to mark",
    options: allTasks.map((task) => ({
      value: task.id,
      label: task.description,
    })),
  });

  if (isCancel(task)) {
    cancel("Operation cancelled.");
    return;
  }

  const status = await select({
    message: "Select status to mark",
    options: [
      { value: TaskStatus.TODO, label: "To do" },
      { value: TaskStatus.IN_PROGRESS, label: "In progress" },
      { value: TaskStatus.DONE, label: "Done" },
    ],
  });

  if (isCancel(status)) {
    cancel("Operation cancelled.");
    return;
  }

  const spin = spinner();
  spin.start("Marking task...");
  try {
    await prisma.task.update({
      where: { id: task },
      data: { status },
    });
    spin.stop("Task marked successfully.");
  } catch (error) {
    spin.stop("Failed to mark task.");
    cancel("Failed to mark task. " + error);
  }
}

async function main() {
  try {
    console.clear();
    intro("Task Tracker");
    let isRunning = true;

    while (isRunning) {
      const action = await select({
        message: "What would you like to do?",
        options: [
          { value: "add", label: "Add new task" },
          { value: "update", label: "Update task" },
          { value: "delete", label: "Delete task" },
          { value: "list", label: "List tasks" },
          { value: "mark", label: "Mark task status" },
          { value: "exit", label: "Exit" },
        ],
      });

      if (isCancel(action)) {
        cancel("Operation cancelled.");
        isRunning = false;
      }

      switch (action) {
        case "add":
          await addTask();
          break;
        case "update":
          await updateTask();
          break;
        case "delete":
          await deleteTask();
          break;
        case "list":
          await listTasks();
          break;
        case "mark":
          await markTask();
          break;
        case "exit":
          isRunning = false;
          break;
        default:
          break;
      }
    }

    outro("Goodbye!");
    process.exit(0);
  } catch (error) {
    console.error(error);
    outro("An error occurred. Please try again.");
    process.exit(1);
  }
}

void (await main());
