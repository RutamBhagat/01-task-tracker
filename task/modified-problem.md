# Task Tracker with Clack

Build an interactive CLI app to track tasks and manage your to-do list using Clack.

Task tracker helps you track what you need to do, what you have done, and what you're currently working on. This project will help you practice programming skills including database operations with Prisma, user input handling, and building a modern interactive CLI.

## Requirements

The application should launch beautiful interactive prompts using @clack/prompts and store tasks in a SQLite database using Prisma. Users should be able to:

- Add, Update, and Delete tasks
- Mark a task as in progress or done
- List all tasks
- List all tasks that are done
- List all tasks that are not done
- List all tasks that are in progress

### Constraints

- Use Bun as the runtime (not Node.js)
- Use @clack/prompts for all interactive prompts
- Use Prisma with SQLite for database storage
- Database file should be in `prisma/` directory
- Use Prisma Client with LibSQL adapter for Bun
- External dependencies: @clack/prompts, prisma, @prisma/client, @prisma/adapter-libsql
- Handle errors and edge cases gracefully
- Support cancellation (Ctrl+C) gracefully

## Usage

```bash
# Launch interactive task tracker
task-cli
```

The app launches an interactive session:

```
┌  Task Tracker
│
◆  What would you like to do?
│  ○ Add new task
│  ○ Update task
│  ○ Delete task
│  ○ Mark task status
│  ○ List tasks
│  ● Exit
└

◇  Goodbye!
```

### Interactive Features

**Add Task**
- Text input with validation
- Spinner during save operation
- Success confirmation

**Update Task**
- Autocomplete to search/select task by description
- Text input for new description
- Spinner during save

**Delete Task**
- Autocomplete to search/select task
- Confirmation prompt before deletion
- Spinner during deletion

**Mark Status**
- Autocomplete to search/select task
- Select prompt for status (TODO, IN_PROGRESS, DONE)
- Spinner during update

**List Tasks**
- Select filter (All, Done, Todo, In Progress)
- Color-coded output:
  - Green for DONE
  - Yellow for IN_PROGRESS
  - White for TODO

**Bulk Operations** (Extra Features)
- Multiselect to choose multiple tasks
- Bulk delete or bulk status update
- Confirmation for bulk operations

## Task Properties

Each task should have:

- `id`: Unique identifier (auto-increment integer)
- `description`: Short description (string)
- `status`: Task status enum - `TODO`, `IN_PROGRESS`, or `DONE`
- `createdAt`: Timestamp when created (auto-generated)
- `updatedAt`: Timestamp when last updated (auto-updated)

## Prisma Schema

Create a Prisma schema file at `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

enum TaskStatus {
  TODO
  IN_PROGRESS
  DONE
}

model Task {
  id          Int        @id @default(autoincrement())
  description String
  status      TaskStatus @default(TODO)
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
}
```

Create a `.env` file in the root directory:

```env
DATABASE_URL="file:./prisma/dev.db"
```

## Clack Integration Guide

### Installation

```bash
# Install dependencies
bun add @clack/prompts @prisma/client @prisma/adapter-libsql
bun add -d prisma

# Initialize Prisma
bunx prisma init --datasource-provider sqlite

# Update schema (see Prisma Schema section above)
# Then generate Prisma Client
bunx prisma generate

# Create database and run migrations
bunx prisma migrate dev --name init
```

### Prisma Client Setup

Create a `lib/prisma.ts` file to set up the Prisma Client with LibSQL adapter for Bun:

```typescript
import { PrismaLibSql } from '@prisma/adapter-libsql';
import { PrismaClient } from '@prisma/client';

const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL ?? 'file:./prisma/dev.db',
});

const prisma = new PrismaClient({ adapter });

export { prisma };
```

**Usage examples:**

```typescript
import { prisma } from './lib/prisma';

// Import TaskStatus enum for type safety
import { TaskStatus } from '@prisma/client';

// Create a task
const task = await prisma.task.create({
  data: {
    description: 'Buy groceries',
    status: TaskStatus.TODO,
  },
});

// Get all tasks
const tasks = await prisma.task.findMany();

// Get tasks by status
const doneTasks = await prisma.task.findMany({
  where: { status: TaskStatus.DONE },
});

// Update a task
await prisma.task.update({
  where: { id: 1 },
  data: {
    description: 'Buy groceries and cook dinner',
  },
});

// Update task status
await prisma.task.update({
  where: { id: 1 },
  data: { status: TaskStatus.IN_PROGRESS },
});

// Delete a task
await prisma.task.delete({
  where: { id: 1 },
});

// Delete multiple tasks
await prisma.task.deleteMany({
  where: {
    id: { in: [1, 2, 3] },
  },
});
```

### Core Components

**Session Management**
```typescript
import { intro, outro } from '@clack/prompts';

intro('Task Tracker');
// ... your prompts here
outro('Goodbye!');
```

**Main Menu**
```typescript
import { select, isCancel } from '@clack/prompts';

const action = await select({
  message: 'What would you like to do?',
  options: [
    { value: 'add', label: 'Add new task' },
    { value: 'update', label: 'Update task' },
    { value: 'delete', label: 'Delete task' },
    { value: 'mark', label: 'Mark task status' },
    { value: 'list', label: 'List tasks' },
    { value: 'exit', label: 'Exit' },
  ],
});

if (isCancel(action)) {
  outro('Operation cancelled');
  process.exit(0);
}
```

**Text Input with Validation**
```typescript
import { text } from '@clack/prompts';

const description = await text({
  message: 'Enter task description',
  placeholder: 'Buy groceries',
  validate: (value) => {
    if (!value || value.trim().length === 0) {
      return 'Description is required';
    }
  },
});
```

**Select Prompt for Status**
```typescript
import { select } from '@clack/prompts';
import { TaskStatus } from '@prisma/client';

const status = await select({
  message: 'Select task status',
  options: [
    { value: TaskStatus.TODO, label: 'To Do' },
    { value: TaskStatus.IN_PROGRESS, label: 'In Progress' },
    { value: TaskStatus.DONE, label: 'Done' },
  ],
});
```

**Autocomplete for Task Search**
```typescript
import { autocomplete } from '@clack/prompts';
import { prisma } from './lib/prisma';

const tasks = await prisma.task.findMany();

const taskId = await autocomplete({
  message: 'Search for a task',
  options: tasks.map(task => ({
    value: task.id,
    label: `#${task.id} - ${task.description}`,
    hint: task.status,
  })),
});
```

**Multiselect for Bulk Operations**
```typescript
import { multiselect } from '@clack/prompts';
import { prisma } from './lib/prisma';

const tasks = await prisma.task.findMany();

const selectedIds = await multiselect({
  message: 'Select tasks to delete',
  options: tasks.map(task => ({
    value: task.id,
    label: `#${task.id} - ${task.description}`,
    hint: task.status,
  })),
  required: false,
});

// Bulk delete
if (selectedIds.length > 0) {
  await prisma.task.deleteMany({
    where: { id: { in: selectedIds } },
  });
}
```

**Confirmation Dialog**
```typescript
import { confirm } from '@clack/prompts';

const shouldDelete = await confirm({
  message: 'Are you sure you want to delete this task?',
  initialValue: false,
});
```

**Spinner for Database Operations**
```typescript
import { spinner } from '@clack/prompts';
import { prisma } from './lib/prisma';
import { TaskStatus } from '@prisma/client';

const s = spinner();
s.start('Saving task');

// Perform database operation
await prisma.task.create({
  data: {
    description: 'Buy groceries',
    status: TaskStatus.TODO,
  },
});

s.stop('Task saved successfully');
```

**Colored Log Output**
```typescript
import { log } from '@clack/prompts';
import { prisma } from './lib/prisma';
import { TaskStatus } from '@prisma/client';

const tasks = await prisma.task.findMany();

// Display tasks with colored status
for (const task of tasks) {
  if (task.status === TaskStatus.DONE) {
    log.success(`#${task.id} - ${task.description}`);
  } else if (task.status === TaskStatus.IN_PROGRESS) {
    log.warn(`#${task.id} - ${task.description}`);
  } else {
    log.info(`#${task.id} - ${task.description}`);
  }
}
```

**Cancellation Handling**
```typescript
import { isCancel, cancel } from '@clack/prompts';

const result = await text({ message: 'Enter task' });

if (isCancel(result)) {
  cancel('Operation cancelled');
  process.exit(0);
}
```

## Implementation Flow

```
Start
  ↓
intro()
  ↓
Main Menu Loop
  ↓
Process selection
  ↓
- Add: text() → validate → spinner → save → success
- Update: autocomplete() → text() → spinner → save → success
- Delete: autocomplete() → confirm() → spinner → delete → success
- Mark: autocomplete() → select() → spinner → update → success
- List: select(filter) → read → format → log.*() → display
- Exit: outro() → exit
  ↓
Repeat or Exit
```

**Core Operations**
- Database queries with Prisma Client
- ID generation (auto-increment by Prisma)
- Timestamp generation (auto by Prisma)
- Input validation
- Error handling
- Cancellation handling (isCancel)

## Getting Started

### Setup

1. Choose Bun as runtime
2. Create project directory
3. Initialize git repository
4. Install dependencies:
   ```bash
   bun add @clack/prompts @prisma/client @prisma/adapter-libsql
   bun add -d prisma
   ```
5. Set up Prisma:
   ```bash
   bunx prisma init --datasource-provider sqlite
   ```
6. Update `prisma/schema.prisma` (see Prisma Schema section)
7. Create `.env` file with `DATABASE_URL="file:./prisma/dev.db"`
8. Create `lib/prisma.ts` with LibSQL adapter setup
9. Run migration:
   ```bash
   bunx prisma migrate dev --name init
   ```

### Implementation Steps

1. **Basic Structure**
   - Set up Prisma Client singleton
   - Set up intro/outro
   - Build main menu with select()
   - Implement basic error handling

2. **Core Operations**
   - Add task: text() with validation + spinner + prisma.task.create()
   - List tasks: select(filter) + prisma.task.findMany() + log utilities with colors
   - Update: autocomplete() + text() + spinner + prisma.task.update()
   - Delete: autocomplete() + confirm() + spinner + prisma.task.delete()
   - Mark status: autocomplete() + select() + spinner + prisma.task.update()

3. **Enhanced Features**
   - Implement autocomplete with prisma.task.findMany()
   - Add multiselect for bulk operations (deleteMany, updateMany)
   - Add cancellation handling (isCancel)
   - Validate all inputs
   - Handle edge cases (empty database, invalid IDs)

### Testing

- Test all menu options (add, update, delete, mark, list)
- Test autocomplete with multiple tasks
- Test multiselect for bulk operations
- Test edge cases: empty database, invalid IDs, cancellation
- Verify database:
  - Use `bunx prisma studio` (browser UI - requires Node.js 22+)
  - Or query directly with Prisma Client
  - Or inspect `prisma/dev.db` with SQLite tools
- Check timestamps are auto-generated correctly
- Test cancellation (Ctrl+C) at various prompts

### Finalizing

- Clean up code
- Add error messages
- Test cancellation (Ctrl+C) handling
- Verify color output
- Write README with examples

By the end of this project, you'll have built a practical task management tool with modern CLI UX using Clack's beautiful interactive prompts and Prisma for type-safe database operations.

Happy coding!
