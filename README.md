# Taskboard

A hierarchical task management web application built with Next.js, featuring a three-column layout for managing tasks, subtasks, and sub-subtasks with persistent database storage.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="screenshots/dark_screen.png">
  <source media="(prefers-color-scheme: light)" srcset="screenshots/light_screen.png">
  <img alt="TaskBoard Application Screenshot" src="screenshots/light_screen.png">
</picture>

## Features

### 📋 Three-Tier Task Hierarchy
- **Tasks**: Main tasks with title, description, start time, and end time
- **Subtasks**: Nested subtasks for each task with completion tracking
- **Sub-subtasks**: Further breakdown of subtasks for granular task management

### 🎨 Modern UI/UX
- **Side-by-side columns**: All three levels visible simultaneously
- **Inline editing**: Click on titles to edit them directly
- **Modal dialogs**: Detailed forms for viewing and editing task information
- **Dark mode**: Toggle between light and dark themes with persistent preference
- **Responsive design**: Built with Tailwind CSS for a clean, modern interface

### 💾 Persistent Storage
- **SQLite database**: Powered by Prisma ORM
- **Cascade deletion**: Removing a parent item automatically removes all children
- **Real-time updates**: Changes reflect immediately without page refresh

### ⚙️ Settings & Configuration
- **Database export**: Download your database as a file
- **Database configuration**: Configure connection via URL or individual parameters
- **Schema documentation**: View complete database schema with collapsible accordion

### 🌐 Network Accessible
- Accessible from other devices on your local network
- Perfect for team collaboration or multi-device access

## Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) with App Router
- **Language**: TypeScript
- **Database**: SQLite with [Prisma ORM](https://www.prisma.io/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Date Handling**: date-fns

## Getting Started

### Prerequisites

- Node.js 18.x or higher
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd TaskBoard
```

2. Install dependencies:
```bash
npm install
```

3. Set up the database:
```bash
npx prisma generate
npx prisma db push
```

4. Run the development server:
```bash
npm run dev
```

5. Open your browser and navigate to:
```
http://localhost:3000
```

### Network Access

To access the application from other devices on your network:

1. Start the development server (it's already configured for network access)
2. Find your local IP address:
   - **Linux/Mac**: `ip addr` or `ifconfig`
   - **Windows**: `ipconfig`
3. Access from other devices using: `http://<your-ip>:3000`

## Usage

### Creating Tasks

1. Click the **"Add Task"** button in the Tasks column
2. Fill in the task details:
   - Title (required)
   - Description (optional)
   - Start date and time (required)
   - End date and time (required)
3. Click **"Create Task"**

### Adding Subtasks

1. Click **"Add Subtask"** on any task card
2. Enter a title and optional description
3. Click **"Add"**

### Adding Sub-subtasks

1. Click **"Add Sub-subtask"** on any subtask card
2. Enter a title and optional description
3. Click **"Add"**

### Editing Items

- **Inline editing**: Click on any title to edit it directly
- **Detailed editing**: Click the "Edit" button on any card to open a modal with full details

### Deleting Items

- Click the **"Delete"** button on any card
- Note: Deleting a parent item will also delete all its children (cascade deletion)

### Toggle Dark Mode

- Click the sun/moon icon in the top-right corner to switch between light and dark themes
- Your preference is automatically saved

### Settings

1. Click the **Settings** icon in the top-right corner
2. **Database Configuration**:
   - **Connection URL** tab: Enter a direct database connection string
   - **Connection Details** tab: Enter individual parameters (host, port, database, username, password)
3. **Database Export**: Click "Export Database" to download your data
4. **Database Schema**: Expand the accordion to view the complete schema documentation

## Database Schema

The application uses a relational database with three main models:

### Task
- `id`: Unique identifier (CUID)
- `title`: Task title
- `description`: Optional description
- `startTime`: Start date and time
- `endTime`: End date and time
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp
- `subtasks`: Related subtasks (one-to-many)

### Subtask
- `id`: Unique identifier (CUID)
- `title`: Subtask title
- `description`: Optional description
- `completed`: Completion status (boolean)
- `taskId`: Foreign key to parent task
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp
- `subsubtasks`: Related sub-subtasks (one-to-many)

### Subsubtask
- `id`: Unique identifier (CUID)
- `title`: Sub-subtask title
- `description`: Optional description
- `completed`: Completion status (boolean)
- `subtaskId`: Foreign key to parent subtask
- `createdAt`: Creation timestamp
- `updatedAt`: Last update timestamp

## API Routes

The application exposes the following REST API endpoints:

### Tasks
- `GET /api/tasks` - Fetch all tasks with nested subtasks and sub-subtasks
- `POST /api/tasks` - Create a new task
- `PATCH /api/tasks/[id]` - Update a task
- `DELETE /api/tasks/[id]` - Delete a task (cascades to children)

### Subtasks
- `POST /api/subtasks` - Create a new subtask
- `PATCH /api/subtasks/[id]` - Update a subtask
- `DELETE /api/subtasks/[id]` - Delete a subtask (cascades to children)

### Sub-subtasks
- `POST /api/subsubtasks` - Create a new sub-subtask
- `PATCH /api/subsubtasks/[id]` - Update a sub-subtask
- `DELETE /api/subsubtasks/[id]` - Delete a sub-subtask

### Database
- `GET /api/export` - Export the database file

## Project Structure

```
TaskBoard/
├── prisma/
│   ├── schema.prisma       # Database schema definition
│   └── dev.db             # SQLite database file
├── src/
│   ├── app/
│   │   ├── api/           # API routes
│   │   │   ├── tasks/     # Task CRUD operations
│   │   │   ├── subtasks/  # Subtask CRUD operations
│   │   │   ├── subsubtasks/ # Sub-subtask CRUD operations
│   │   │   └── export/    # Database export
│   │   ├── globals.css    # Global styles and Tailwind config
│   │   ├── layout.tsx     # Root layout
│   │   └── page.tsx       # Main application page
│   ├── components/
│   │   └── ui/            # Reusable UI components
│   │       ├── button.tsx
│   │       ├── dialog.tsx
│   │       ├── input.tsx
│   │       ├── textarea.tsx
│   │       ├── label.tsx
│   │       ├── accordion.tsx
│   │       └── tabs.tsx
│   └── lib/
│       ├── prisma.ts      # Prisma client instance
│       └── utils.ts       # Utility functions
├── screenshots/           # Application screenshots
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

## Development

### Build for Production

```bash
npm run build
```

### Start Production Server

```bash
npm start
```

### Database Management

```bash
# Generate Prisma Client
npx prisma generate

# Push schema changes to database
npx prisma db push

# Open Prisma Studio (database GUI)
npx prisma studio
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.


## Support

For issues, questions, or contributions, please open an issue in the repository.

---

Built with ❤️ using Next.js, Prisma, and Tailwind CSS
