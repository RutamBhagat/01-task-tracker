import { intro, outro, select, isCancel, cancel } from "@clack/prompts";
import { prisma } from "./lib/prisma";
import { TaskStatus } from "./prisma/generated/prisma/enums";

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
        case "exit":
          isRunning = false;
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
