import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { connectDB } from "./config/mongodb";
import { createAuthPlugin } from "./middleware/auth";
import { authRoutes } from "./routes/auth";
import { itemsRoutes } from "./routes/items";
import { borrowingRoutes } from "./routes/borrowing";

// Initialize Elysia app
const app = new Elysia();

// CORS configuration
app.use(
  cors({
    origin: true, // Allow all origins in development
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Connect to MongoDB
await connectDB();

// JWT Secret from environment
const JWT_SECRET =
  process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production";

// Add authentication plugin
app.use(createAuthPlugin(JWT_SECRET));

// Health check endpoint
app.get("/health", () => ({
  status: "ok",
  timestamp: new Date().toISOString(),
  uptime: process.uptime(),
}));

// Root endpoint
app.get("/", () => ({
  name: "Asset Borrowing & Returning System API",
  version: "1.0.0",
  endpoints: {
    health: "/health",
    auth: {
      register: "POST /api/auth/register",
      login: "POST /api/auth/login",
      me: "GET /api/auth/me",
    },
    items: {
      list: "GET /api/items",
      detail: "GET /api/items/:id",
      create: "POST /api/items",
      update: "PUT /api/items/:id",
      delete: "DELETE /api/items/:id",
    },
    borrowing: {
      requests: "GET /api/borrowing/requests",
      myBorrowings: "GET /api/borrowing/my-borrowings",
      detail: "GET /api/borrowing/:id",
      createRequest: "POST /api/borrowing/request",
      approve: "PUT /api/borrowing/:id/approve",
      confirmBorrow: "PUT /api/borrowing/:id/confirm-borrow",
      return: "PUT /api/borrowing/:id/return",
    },
  },
}));

// Register routes
app.use(authRoutes);
app.use(itemsRoutes);
app.use(borrowingRoutes);

// Global error handler
app.onError(({ code, error, set }) => {
  console.error(`Error [${code}]:`, error);

  // Handle specific error codes
  switch (code) {
    case "NOT_FOUND":
      set.status = 404;
      return {
        success: false,
        error: "Resource not found",
      };
    case "VALIDATION":
      set.status = 400;
      return {
        success: false,
        error: "Validation error",
        details: error.message,
      };
    case "INTERNAL_SERVER_ERROR":
      set.status = 500;
      return {
        success: false,
        error: "Internal server error",
      };
    default:
      set.status = 500;
      const errorMessage =
        error instanceof Error ? error.message : "An unexpected error occurred";
      return {
        success: false,
        error: errorMessage,
      };
  }
});

// 404 handler for unmatched routes
app.all("*", ({ set }) => {
  set.status = 404;
  return {
    success: false,
    error: "Route not found",
  };
});

// Start server
const PORT = process.env.PORT || 3000;

console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   Asset Borrowing & Returning System API                  ║
║                                                           ║
║   Server running on: http://localhost:${PORT}                    ║
║   Environment: ${process.env.NODE_ENV || "development"}                            ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
`);

app.listen(PORT);

console.log(`🚀 Server is listening on port ${PORT}`);

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("\n🛑 Shutting down gracefully...");
  try {
    // Close MongoDB connection
    const mongoose = await import("mongoose");
    await mongoose.default.connection.close();
    console.log("✅ MongoDB connection closed");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error during shutdown:", error);
    process.exit(1);
  }
});

process.on("SIGTERM", async () => {
  console.log("\n🛑 SIGTERM received, shutting down gracefully...");
  try {
    const mongoose = await import("mongoose");
    await mongoose.default.connection.close();
    console.log("✅ MongoDB connection closed");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error during shutdown:", error);
    process.exit(1);
  }
});

export default app;
