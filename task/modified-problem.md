# GitHub User Activity (Interactive CLI Version)

Build a CLI that fetches and displays GitHub user activity using @clack/prompts. Follow these incremental steps to build the project like a real developer.

---

## Step 1: Basic Setup & Hello World

**Goal**: Get @clack/prompts working with basic intro/outro

**Tasks**:
- Install @clack/prompts: `bun add @clack/prompts`
- Create `index.ts` entry file
- Import and use `intro()` and `outro()`
- Make file executable with bun

**Acceptance Criteria**:
- Running `bun index.ts` shows intro and outro messages
- Clean, styled terminal output

**Code Hint**:
```typescript
import { intro, outro } from "@clack/prompts";

intro("GitHub Activity Viewer");
// Your code here
outro("Goodbye!");
```

---

## Step 2: Add Interactive Menu Loop

**Goal**: Create main menu that loops until user exits

**Tasks**:
- Import `select` from @clack/prompts
- Create menu with "Fetch activity" and "Exit" options
- Add while loop to keep showing menu
- Handle exit option to break loop

**Acceptance Criteria**:
- Menu displays after intro
- Selecting "Exit" stops program and shows outro
- Menu reappears after other selections
- Clean exit without errors

**Code Hint**:
```typescript
let isRunning = true;

while (isRunning) {
  const action = await select({
    message: "What would you like to do?",
    options: [
      { value: "fetch", label: "Fetch user activity" },
      { value: "exit", label: "Exit" }
    ]
  });

  if (action === "exit") {
    isRunning = false;
  }
}
```

---

## Step 3: Prompt for Username

**Goal**: Get username input from user (no API yet)

**Tasks**:
- Import `text` from @clack/prompts
- Add username prompt when "Fetch activity" selected
- Validate input (not empty)
- Log username to console for testing

**Acceptance Criteria**:
- Selecting "Fetch activity" prompts for username
- Empty input shows validation error
- Entered username logged to console
- Returns to menu after logging

**Code Hint**:
```typescript
if (action === "fetch") {
  const username = await text({
    message: "Enter GitHub username",
    placeholder: "kamranahmedse",
    validate: (value) => {
      if (!value) return "Username required";
    }
  });

  console.log(`Username entered: ${username}`);
}
```

---

## Step 4: Fetch from GitHub API

**Goal**: Make real API call and show raw data

**Tasks**:
- Import `spinner` from @clack/prompts
- Use fetch to call `https://api.github.com/users/<username>/events`
- Show spinner during fetch
- Log raw JSON response
- Use built-in fetch (no libraries)

**Acceptance Criteria**:
- Spinner shows "Fetching activity..." while loading
- API response logged to console
- Spinner stops after fetch completes
- Works with real GitHub usernames

**Code Hint**:
```typescript
const spin = spinner();
spin.start("Fetching activity...");

const response = await fetch(
  `https://api.github.com/users/${username}/events`
);
const events = await response.json();

spin.stop("Activity loaded");
console.log(events);
```

---

## Step 5: Parse and Display Activity

**Goal**: Format events into readable output

**Tasks**:
- Parse different event types: PushEvent, IssuesEvent, WatchEvent, CreateEvent, etc.
- Format each type appropriately:
  - PushEvent: "Pushed X commits to repo"
  - IssuesEvent: "Opened/closed issue in repo"
  - WatchEvent: "Starred repo"
- Use `log` from @clack/prompts for styled output
- Remove console.log, use proper formatting

**Acceptance Criteria**:
- Events displayed in human-readable format
- Different event types handled correctly
- Output styled with clack log utilities
- No raw JSON in output

**Code Hint**:
```typescript
import { log } from "@clack/prompts";

for (const event of events) {
  switch (event.type) {
    case "PushEvent":
      const commits = event.payload.commits.length;
      log.info(`Pushed ${commits} commits to ${event.repo.name}`);
      break;
    case "WatchEvent":
      log.info(`Starred ${event.repo.name}`);
      break;
    // ... other types
  }
}
```

---

## Step 6: Add Error Handling

**Goal**: Handle failures gracefully

**Tasks**:
- Check for 404 (invalid username)
- Handle network errors (try/catch)
- Handle cancellation (Ctrl+C) with `isCancel`
- Show appropriate error messages with `log.error`

**Acceptance Criteria**:
- Invalid username shows error, returns to menu
- Network failures handled without crash
- Ctrl+C during prompts exits cleanly
- All errors show user-friendly messages

**Code Hint**:
```typescript
import { isCancel, cancel } from "@clack/prompts";

if (isCancel(username)) {
  cancel("Operation cancelled");
  process.exit(0);
}

try {
  const response = await fetch(url);

  if (!response.ok) {
    if (response.status === 404) {
      log.error("User not found");
    } else {
      log.error("Failed to fetch activity");
    }
    continue; // back to menu
  }

  // ... process events
} catch (error) {
  log.error("Network error occurred");
}
```

---

## Step 7: Polish & Advanced Features (Optional)

**Goal**: Add extra functionality and improve UX

**Optional Enhancements**:
- **Filter by event type**: Add submenu to select which events to show
- **Limit results**: Show only first N events
- **Date formatting**: Display when events occurred
- **Better formatting**: Use tables or structured output
- **Caching**: Store fetched data temporarily
- **Multiple users**: Compare activity across users
- **Additional data**: Fetch repos, followers, etc.

**Example - Event Type Filter**:
```typescript
const eventType = await select({
  message: "Which events?",
  options: [
    { value: "all", label: "All events" },
    { value: "PushEvent", label: "Commits only" },
    { value: "WatchEvent", label: "Stars only" }
  ]
});

// Filter events array before display
```

---

## Summary

After completing all steps, you'll have:
- Interactive CLI with menu navigation
- GitHub API integration
- Multiple event types displayed
- Proper error handling
- Professional UX with @clack/prompts

API Docs: https://docs.github.com/en/rest/activity/events#list-events-for-the-authenticated-user
