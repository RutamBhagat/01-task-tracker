import {
  intro,
  outro,
  cancel,
  spinner,
  log,
  select,
  isCancel,
  text,
} from "@clack/prompts";
import { z } from "zod";
import {
  EventType,
  type GithubEvent,
  type GithubEventsResponse,
} from "./types";

async function formatEvent(event: GithubEvent) {
  switch (event.type) {
    case EventType.PushEvent: {
      const repoName = event.repo.name;
      return `Pushed to ${repoName}`;
    }
    case EventType.CreateEvent: {
      const refType = event.payload.ref_type;
      const refName = event.payload.ref;
      const repoName = event.repo.name;
      return `Created ${refType} ${refName} in ${repoName}`;
    }
    case EventType.WatchEvent: {
      const repoName = event.repo.name;
      return `Starred ${repoName}`;
    }
    case EventType.ForkEvent: {
      const repoName = event.repo.name;
      return `Forked ${repoName}`;
    }
    default:
      return "Unknown event type";
  }
}

async function fetchUserActivity() {
  const username = await text({
    message: "Enter GitHub username",
    placeholder: "john-doe",
    validate: (value) => {
      const usernameSchema = z.string().min(1, "Username is required");
      const result = usernameSchema.safeParse(value);
      return result.success ? undefined : result.error.issues[0]?.message;
    },
  });

  if (isCancel(username)) {
    cancel("Operation cancelled.");
    return;
  }

  const spin = spinner();
  spin.start("Fetching user activity...");
  try {
    const response = await fetch(
      `https://api.github.com/users/${username}/events`
    );

    if (!response.ok) {
      spin.stop("Failed to fetch user activity.");
      return;
    }

    const events = (await response.json()) as GithubEventsResponse;
    spin.stop("User activity fetched successfully.");

    if (events.length === 0) {
      log.message("No activity found.");
      return;
    }

    const pushEvents = events.filter(
      (event) => event.type === EventType.PushEvent
    );
    const createEvents = events.filter(
      (event) => event.type === EventType.CreateEvent
    );
    const watchEvents = events.filter(
      (event) => event.type === EventType.WatchEvent
    );
    const forkEvents = events.filter(
      (event) => event.type === EventType.ForkEvent
    );

    pushEvents.forEach(async (event) => {
      const formattedEvent = await formatEvent(event);
      log.success(formattedEvent);
    });
    createEvents.forEach(async (event) => {
      const formattedEvent = await formatEvent(event);
      log.error(formattedEvent);
    });
    watchEvents.forEach(async (event) => {
      const formattedEvent = await formatEvent(event);
      log.info(formattedEvent);
    });
    forkEvents.forEach(async (event) => {
      const formattedEvent = await formatEvent(event);
      log.warn(formattedEvent);
    });
  } catch (error) {
    spin.stop("Failed to fetch user activity.");
    cancel("Failed to fetch user activity.");
  }
}

async function main() {
  try {
    console.clear();
    intro("GitHub Activity Viewer");
    let isRunning = true;

    while (isRunning) {
      const action = await select({
        message: "What would you like to do?",
        options: [
          { value: "fetch", label: "Fetch user activity" },
          { value: "exit", label: "Exit" },
        ],
      });

      if (isCancel(action)) {
        cancel("Operation cancelled.");
        isRunning = false;
      }

      switch (action) {
        case "fetch":
          await fetchUserActivity();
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

await main();
