# Asset Borrowing & Returning System

> **⚠️ VIBE CODING PROJECT** ⚠️
>
> This is a **vibe coding** project built for learning and exploring new technologies.
>
> **What is Vibe Coding?**
>
> - Coding driven by curiosity and experimentation rather than strict requirements
> - Learning new tech stack by building something practical
> - "Figure it out as we go" approach
> - Code may not be production-ready or follow best practices
> - **NOT suitable for production use without significant refactoring**
>
> **Learning Goals:**
>
> - Exploring Bun.js runtime
> - Trying out ElysiaJS framework
> - Learning TanStack ecosystem (Router, Query, Table)
> - Experimenting with MongoDB + Docker on Raspberry Pi 5
> - Understanding full-stack TypeScript development

## Tech Stack

### Backend

- **Runtime**: Bun.js
- **Framework**: ElysiaJS
- **Database**: MongoDB
- **Authentication**: JWT (jsonwebtoken)
- **Image Processing**: Sharp (thumbnail generation)
- **Validation**: Zod

### Frontend

- **Framework**: React + TypeScript + Vite
- **Routing**: TanStack Router
- **State Management**: TanStack Query
- **Table**: TanStack Table
- **Styling**: Tailwind CSS

### Deployment

- **Platform**: Raspberry Pi 5 (ARM64)
- **Containerization**: Docker + Docker Compose

## Features

### Authentication

- User registration and login
- JWT-based authentication
- Role-based access control (User, Manager, Admin)

### Inventory Management

- CRUD operations for items
- Image upload with Base64 encoding
- Automatic thumbnail generation
- Dynamic attributes (JSON fields)
- Search and filtering
- Pagination

### Borrowing Workflow

- Create borrow request
- Manager/Admin approval
- User confirms borrowing
- User returns item
- Status tracking (pending → approved → borrowed → returned)

## Project Structure

```
item-rental/
├── backend/                 # Backend API
│   ├── src/
│   │   ├── config/         # MongoDB configuration
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Auth middleware
│   │   ├── validators/     # Zod schemas
│   │   ├── utils/          # Image handling utilities
│   │   └── index.ts        # Main app entry
│   ├── package.json
│   ├── tsconfig.json
│   ├── Dockerfile
│   └── .env.example
│
├── frontend/               # Frontend UI
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── ui/        # Basic components (Button, Input, etc.)
│   │   │   ├── layout/    # Layout components (Header, Sidebar)
│   │   │   └── feedback/  # Toast, Alert components
│   │   ├── features/      # Feature-specific code
│   │   │   ├── auth/     # Auth hooks and components
│   │   │   ├── inventory/ # Inventory hooks and components
│   │   │   └── borrowing/ # Borrowing hooks and components
│   │   ├── lib/          # Utilities and API client
│   │   └── routes/       # TanStack Router routes
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── Dockerfile
│   └── .env.example
│
├── docker-compose.yml     # Docker Compose configuration
└── README.md             # This file
```

## Quick Start

### Prerequisites

- Docker and Docker Compose
- (Optional) Bun.js for local backend development
- (Optional) Node.js 20+ for local frontend development

### Using Docker Compose (Recommended)

1. Clone the repository:

```bash
git clone <repository-url>
cd item-rental
```

2. Create environment files:

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

3. Start the services:

```bash
docker-compose up -d
```

4. Access the application:

- Frontend: http://localhost
- Backend API: http://localhost:3000
- MongoDB: mongodb://localhost:27017

### Local Development

#### Backend

```bash
cd backend
bun install
bun run dev
```

#### Frontend

```bash
cd frontend
npm install
npm run dev
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Items

- `GET /api/items` - List items (with pagination, search, filter)
- `GET /api/items/:id` - Get item details
- `POST /api/items` - Create new item (Manager/Admin)
- `PUT /api/items/:id` - Update item (Manager/Admin)
- `DELETE /api/items/:id` - Delete item (Manager/Admin)

### Borrowing

- `GET /api/borrowing/requests` - List all borrow requests (Manager/Admin)
- `GET /api/borrowing/my-borrowings` - List current user's borrowings
- `GET /api/borrowing/:id` - Get borrow request details
- `POST /api/borrowing/request` - Create borrow request
- `PUT /api/borrowing/:id/approve` - Approve/Reject request (Manager/Admin)
- `PUT /api/borrowing/:id/confirm-borrow` - Confirm item borrowed
- `PUT /api/borrowing/:id/return` - Return item

## Environment Variables

### Backend (.env)

```
MONGODB_URI=mongodb://mongodb:27017/asset-system
JWT_SECRET=your-super-secret-jwt-key-change-in-production
PORT=3000
NODE_ENV=development
```

### Frontend (.env)

```
VITE_API_URL=http://localhost:3000
```

## Development Notes

### Backend

- Uses MongoDB transactions for concurrency safety
- Sharp library for ARM64-optimized image processing
- JWT authentication with role-based access control
- Zod schemas shared between frontend and backend

### Frontend

- TanStack Query for data fetching and caching
- TanStack Router for file-based routing
- Base64 image upload (no multipart/form-data needed)
- Tailwind CSS for styling

### For Students/Learners

The following areas are marked as exercises for you to complete:

1. **API Client** (`frontend/src/lib/api/client.ts`)
   - Enhance error handling
   - Add request interceptors
   - Implement token refresh
   - Add request cancellation

2. **TanStack Query Hooks**
   - Better error handling with toasts
   - Optimistic updates
   - Infinite scroll
   - Real-time updates (polling/WebSocket)

3. **Feature Components**
   - Complete inventory management UI
   - Complete borrowing workflow UI
   - Add dashboard with statistics

## Development Notes

### Vibe Coding Approach

This project follows a "vibe coding" philosophy:

- **Experimental**: Code structure may evolve as we learn
- **Learning-focused**: Comments and structure prioritize understanding over optimization
- **Iterative**: Features are built incrementally
- **Not production-ready**: Missing proper error handling, testing, security hardening

### Backend

- Uses MongoDB transactions for concurrency safety
- Sharp library for ARM64-optimized image processing
- JWT authentication with role-based access control
- Zod schemas shared between frontend and backend

### Frontend

- TanStack Query for data fetching and caching
- TanStack Router for file-based routing
- Base64 image upload (no multipart/form-data needed)
- Tailwind CSS for styling

### For Students/Learners

The following areas are marked as exercises for you to complete:

1. **API Client** (`frontend/src/lib/api/client.ts`)
   - Enhance error handling
   - Add request interceptors
   - Implement token refresh
   - Add request cancellation

2. **TanStack Query Hooks**
   - Better error handling with toasts
   - Optimistic updates
   - Infinite scroll
   - Real-time updates (polling/WebSocket)

3. **Feature Components**
   - Complete inventory management UI
   - Complete borrowing workflow UI
   - Add dashboard with statistics

## Deployment

### Raspberry Pi 5 Setup

1. Install Docker and Docker Compose on Raspberry Pi 5
2. Clone the repository
3. Configure environment variables
4. Run `docker-compose up -d`

The ARM64-optimized Docker images will be built and deployed automatically.

## Disclaimer

**This is a LEARNING PROJECT, not production software.**

Issues you may encounter:

- Incomplete error handling
- Missing input validation
- No comprehensive testing
- Security vulnerabilities (CORS, auth, etc.)
- Performance issues
- Hardcoded values
- Missing edge case handling

Use at your own risk! This project is for educational purposes only.

## License

MIT

## Authors

- Development Team
