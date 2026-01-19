import { Elysia } from "elysia";
import { jwt } from "@elysiajs/jwt";

// Extend Elysia context to include user and jwt
export interface AuthUser {
  _id: string;
  email: string;
  name: string;
  role: "user" | "manager" | "admin";
}

export interface AuthContext {
  user?: AuthUser;
  jwt?: {
    sign: (payload: any) => Promise<string>;
    verify: (token: string) => Promise<any>;
  };
}

/**
 * Generate JWT token for user
 */
export const generateToken = async (
  jwtPlugin: any,
  user: {
    _id: string;
    email: string;
    name: string;
    role: string;
  },
): Promise<string> => {
  return await jwtPlugin.sign({
    userId: user._id,
    email: user.email,
    name: user.name,
    role: user.role,
  });
};

/**
 * Create JWT authentication plugin
 * @param secret - JWT secret key
 * @returns Elysia plugin
 */
export const createAuthPlugin = (secret: string) => {
  return new Elysia({ name: "auth-plugin" })
    .use(
      jwt({
        name: "jwt",
        secret: secret,
      }),
    )
    .derive(async ({ jwt, request }: any) => {
      // Extract token from Authorization header
      const authHeader = request.headers.get("Authorization");
      const token = authHeader?.replace("Bearer ", "");

      if (!token) {
        return { user: undefined };
      }

      try {
        // Verify JWT token
        const payload = await jwt.verify(token);

        if (!payload || typeof payload === "string") {
          return { user: undefined };
        }

        // Return user info from payload
        return {
          user: {
            _id: payload.userId as string,
            email: payload.email as string,
            name: payload.name as string,
            role: payload.role as "user" | "manager" | "admin",
          },
        };
      } catch (error) {
        console.error("JWT verification failed:", error);
        return { user: undefined };
      }
    });
};

/**
 * Middleware to require authentication
 * Returns 401 if user is not authenticated
 */
export const requireAuth = () => {
  return new Elysia({ name: "require-auth" }).derive(({ user, set }: any) => {
    if (!user) {
      set.status = 401;
      throw new Error("Unauthorized: Please login to continue");
    }
    return {};
  });
};

/**
 * Middleware to require specific role
 * @param allowedRoles - Array of allowed roles
 * @returns Elysia middleware
 */
export const requireRole = (allowedRoles: ("user" | "manager" | "admin")[]) => {
  return new Elysia({ name: "require-role" }).derive(({ user, set }: any) => {
    if (!user) {
      set.status = 401;
      throw new Error("Unauthorized: Please login to continue");
    }

    if (!allowedRoles.includes(user.role)) {
      set.status = 403;
      throw new Error("Forbidden: Insufficient permissions");
    }

    return {};
  });
};

/**
 * Error handler for authentication errors
 */
export const authErrorHandler = () => {
  return new Elysia({ name: "auth-error-handler" }).onError(
    ({ user, set, error }: any) => {
      if (
        error.message.includes("Unauthorized") ||
        error.message.includes("Forbidden")
      ) {
        set.status = error.message.includes("Unauthorized") ? 401 : 403;
        return {
          success: false,
          error: error.message,
        };
      }
    },
  );
};
