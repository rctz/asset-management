import { Elysia, t } from "elysia";
import User from "../models/User";
import { generateToken, AuthUser } from "../middleware/auth";

// Define context type for auth routes
interface AuthContext {
  user?: AuthUser;
  jwt?: any;
  body: any;
  set: any;
}

export const authRoutes = new Elysia({ prefix: "/api/auth" })
  .post(
    "/register",
    async ({ body, jwt, set }: AuthContext) => {
      try {
        const validatedData = body as {
          email: string;
          name: string;
          password: string;
          role?: string;
        };

        // Check if user already exists
        const existingUser = await User.findOne({ email: validatedData.email });
        if (existingUser) {
          set.status = 400;
          return {
            success: false,
            error: "Email already registered",
          };
        }

        // Create new user
        const user = new User(validatedData);
        await user.save();

        // Generate JWT token
        const token = await generateToken(jwt, {
          _id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
        });

        set.status = 201;
        return {
          success: true,
          message: "User registered successfully",
          token,
          user: {
            _id: user._id.toString(),
            email: user.email,
            name: user.name,
            role: user.role,
          },
        };
      } catch (error: any) {
        set.status = 500;
        return {
          success: false,
          error: error.message || "Registration failed",
        };
      }
    },
    {
      body: t.Object({
        email: t.String({ format: "email" }),
        name: t.String({ minLength: 1 }),
        password: t.String({ minLength: 6 }),
        role: t.Optional(
          t.Union([
            t.Literal("user"),
            t.Literal("manager"),
            t.Literal("admin"),
          ]),
        ),
      }),
    },
  )
  .post(
    "/login",
    async ({ body, jwt, set }: AuthContext) => {
      try {
        const validatedData = body as {
          email: string;
          password: string;
        };

        // Find user by email
        const user = await User.findOne({ email: validatedData.email });
        if (!user) {
          set.status = 401;
          return {
            success: false,
            error: "Invalid email or password",
          };
        }

        // Check password
        const isPasswordValid = await user.comparePassword(
          validatedData.password,
        );
        if (!isPasswordValid) {
          set.status = 401;
          return {
            success: false,
            error: "Invalid email or password",
          };
        }

        // Generate JWT token
        const token = await generateToken(jwt, {
          _id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
        });

        return {
          success: true,
          message: "Login successful",
          token,
          user: {
            _id: user._id.toString(),
            email: user.email,
            name: user.name,
            role: user.role,
          },
        };
      } catch (error: any) {
        set.status = 500;
        return {
          success: false,
          error: error.message || "Login failed",
        };
      }
    },
    {
      body: t.Object({
        email: t.String({ format: "email" }),
        password: t.String(),
      }),
    },
  )
  .get("/me", async ({ user, set }: AuthContext) => {
    try {
      if (!user) {
        set.status = 401;
        return {
          success: false,
          error: "Unauthorized",
        };
      }

      return {
        success: true,
        user: {
          _id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      };
    } catch (error: any) {
      set.status = 500;
      return {
        success: false,
        error: error.message || "Failed to fetch user",
      };
    }
  });
