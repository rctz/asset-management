import { Elysia, t } from "elysia";
import { z } from "zod";
import BorrowRecord from "../models/BorrowRecord";
import Item from "../models/Item";
import {
  BorrowRequestSchema,
  BorrowApproveSchema,
} from "../validators/item.schema";
import { AuthUser } from "../middleware/auth";
import mongoose from "mongoose";

// Define context type for routes
interface BorrowingContext {
  user?: AuthUser;
  query: any;
  params: any;
  body: any;
  set: any;
}

export const borrowingRoutes = new Elysia({ prefix: "/api/borrowing" })
  // Get all borrow requests (Manager/Admin only)
  .get(
    "/requests",
    async ({ query, user, set }: BorrowingContext) => {
      try {
        const {
          page = "1",
          limit = "10",
          status,
          sort = "createdAt",
          order = "desc",
        } = query;

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        // Build query
        const filter: any = {};

        if (status) {
          filter.status = status;
        }

        // Build sort
        const sortObj: any = {};
        sortObj[sort] = order === "asc" ? 1 : -1;

        // Execute query with population
        const [requests, total] = await Promise.all([
          BorrowRecord.find(filter)
            .populate("item_id")
            .populate("user_id", "email name")
            .populate("approved_by", "email name")
            .sort(sortObj)
            .skip(skip)
            .limit(limitNum)
            .lean(),
          BorrowRecord.countDocuments(filter),
        ]);

        return {
          success: true,
          data: requests,
          pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            pages: Math.ceil(total / limitNum),
          },
        };
      } catch (error) {
        console.error("Get borrow requests error:", error);
        set.status = 500;
        return {
          success: false,
          error: "Failed to fetch borrow requests",
        };
      }
    },
    {
      query: t.Object({
        page: t.Optional(t.String()),
        limit: t.Optional(t.String()),
        status: t.Optional(t.String()),
        sort: t.Optional(t.String()),
        order: t.Optional(t.String()),
      }),
    },
  )

  // Get current user's borrowings
  .get(
    "/my-borrowings",
    async ({ query, user, set }: BorrowingContext) => {
      try {
        if (!user) {
          set.status = 401;
          return {
            success: false,
            error: "Unauthorized",
          };
        }

        const {
          page = "1",
          limit = "10",
          status,
          sort = "createdAt",
          order = "desc",
        } = query;

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        // Build query
        const filter: any = {
          user_id: user._id,
        };

        if (status) {
          filter.status = status;
        }

        // Build sort
        const sortObj: any = {};
        sortObj[sort] = order === "asc" ? 1 : -1;

        // Execute query with population
        const [borrowings, total] = await Promise.all([
          BorrowRecord.find(filter)
            .populate("item_id")
            .populate("approved_by", "email name")
            .sort(sortObj)
            .skip(skip)
            .limit(limitNum)
            .lean(),
          BorrowRecord.countDocuments(filter),
        ]);

        return {
          success: true,
          data: borrowings,
          pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            pages: Math.ceil(total / limitNum),
          },
        };
      } catch (error) {
        console.error("Get my borrowings error:", error);
        set.status = 500;
        return {
          success: false,
          error: "Failed to fetch borrowings",
        };
      }
    },
    {
      query: t.Object({
        page: t.Optional(t.String()),
        limit: t.Optional(t.String()),
        status: t.Optional(t.String()),
        sort: t.Optional(t.String()),
        order: t.Optional(t.String()),
      }),
    },
  )

  // Get single borrow request by ID
  .get("/:id", async ({ params, user, set }: BorrowingContext) => {
    try {
      const borrowRecord = await BorrowRecord.findById(params.id)
        .populate("item_id")
        .populate("user_id", "email name")
        .populate("approved_by", "email name");

      if (!borrowRecord) {
        set.status = 404;
        return {
          success: false,
          error: "Borrow request not found",
        };
      }

      // Check if user has access to this record
      const isOwner = user?._id === borrowRecord.user_id._id.toString();
      const isManager = user?.role === "manager" || user?.role === "admin";

      if (!isManager && !isOwner) {
        set.status = 403;
        return {
          success: false,
          error: "Forbidden",
        };
      }

      return {
        success: true,
        data: borrowRecord,
      };
    } catch (error) {
      console.error("Get borrow request error:", error);
      set.status = 500;
      return {
        success: false,
        error: "Failed to fetch borrow request",
      };
    }
  })

  // Create borrow request
  .post(
    "/request",
    async ({ body, user, set }: BorrowingContext) => {
      try {
        if (!user) {
          set.status = 401;
          return {
            success: false,
            error: "Unauthorized",
          };
        }

        // Validate request body
        const validatedData = BorrowRequestSchema.parse(body) as any;

        // Check if item exists
        const item = await Item.findById(validatedData.item_id);
        if (!item) {
          set.status = 404;
          return {
            success: false,
            error: "Item not found",
          };
        }

        // Check if quantity is available (NOT reducing stock - just checking)
        if (validatedData.quantity > item.quantity) {
          set.status = 400;
          return {
            success: false,
            error: `Requested quantity exceeds available quantity (${item.quantity})`,
          };
        }

        // Use MongoDB transaction for concurrency safety
        const session = await mongoose.startSession();
        session.startTransaction();

        try {
          // Create borrow record
          const borrowRecord = new BorrowRecord({
            item_id: validatedData.item_id,
            user_id: user._id,
            quantity: validatedData.quantity,
            remark: validatedData.remark,
            status: "pending",
          });

          await borrowRecord.save({ session });

          await session.commitTransaction();
          session.endSession();

          // Populate and return
          const populatedRecord = await BorrowRecord.findById(
            borrowRecord._id,
          ).populate("item_id");

          set.status = 201;
          return {
            success: true,
            message: "Borrow request created successfully",
            data: populatedRecord,
          };
        } catch (transactionError) {
          await session.abortTransaction();
          session.endSession();
          throw transactionError;
        }
      } catch (error) {
        if (error instanceof z.ZodError) {
          set.status = 400;
          return {
            success: false,
            error: "Validation error",
            details: error.errors,
          };
        }

        console.error("Create borrow request error:", error);
        set.status = 500;
        return {
          success: false,
          error: "Failed to create borrow request",
        };
      }
    },
    {
      body: t.Object({
        item_id: t.String(),
        quantity: t.Number(),
        remark: t.Optional(t.String()),
      }),
    },
  )

  // Approve/Reject borrow request (Manager/Admin only)
  .put(
    "/:id/approve",
    async ({ params, body, user, set }: BorrowingContext) => {
      try {
        if (!user || (user.role !== "manager" && user.role !== "admin")) {
          set.status = 403;
          return {
            success: false,
            error: "Forbidden: Manager or Admin role required",
          };
        }

        // Validate request body
        const validatedData = BorrowApproveSchema.parse(body) as any;

        // Find borrow record
        const borrowRecord = await BorrowRecord.findById(params.id);
        if (!borrowRecord) {
          set.status = 404;
          return {
            success: false,
            error: "Borrow request not found",
          };
        }

        // Check if record is in pending status
        if (borrowRecord.status !== "pending") {
          set.status = 400;
          return {
            success: false,
            error: `Cannot ${validatedData.approved ? "approve" : "reject"} a request with status '${borrowRecord.status}'`,
          };
        }

        // Use transaction
        const session = await mongoose.startSession();
        session.startTransaction();

        try {
          // Update borrow record
          borrowRecord.status = validatedData.approved
            ? "approved"
            : "rejected";
          borrowRecord.approved_by = user._id as any;
          borrowRecord.approved_at = new Date();

          await borrowRecord.save({ session });

          await session.commitTransaction();
          session.endSession();

          // Populate and return
          const populatedRecord = await BorrowRecord.findById(borrowRecord._id)
            .populate("item_id")
            .populate("user_id", "email name")
            .populate("approved_by", "email name");

          return {
            success: true,
            message: validatedData.approved
              ? "Borrow request approved"
              : "Borrow request rejected",
            data: populatedRecord,
          };
        } catch (transactionError) {
          await session.abortTransaction();
          session.endSession();
          throw transactionError;
        }
      } catch (error) {
        if (error instanceof z.ZodError) {
          set.status = 400;
          return {
            success: false,
            error: "Validation error",
            details: error.errors,
          };
        }

        console.error("Approve borrow request error:", error);
        set.status = 500;
        return {
          success: false,
          error: "Failed to approve/reject borrow request",
        };
      }
    },
    {
      body: t.Object({
        approved: t.Boolean(),
        remark: t.Optional(t.String()),
      }),
    },
  )

  // Confirm item as borrowed (User only)
  .put(
    "/:id/confirm-borrow",
    async ({ params, user, set }: BorrowingContext) => {
      try {
        if (!user) {
          set.status = 401;
          return {
            success: false,
            error: "Unauthorized",
          };
        }

        // Find borrow record
        const borrowRecord = await BorrowRecord.findById(params.id);
        if (!borrowRecord) {
          set.status = 404;
          return {
            success: false,
            error: "Borrow request not found",
          };
        }

        // Check if user owns this record
        if (borrowRecord.user_id.toString() !== user._id) {
          set.status = 403;
          return {
            success: false,
            error: "Forbidden: You can only confirm your own borrowings",
          };
        }

        // Check if record is in approved status
        if (borrowRecord.status !== "approved") {
          set.status = 400;
          return {
            success: false,
            error: `Cannot confirm borrowing with status '${borrowRecord.status}'`,
          };
        }

        // Update status to borrowed
        borrowRecord.status = "borrowed";
        borrowRecord.borrowed_at = new Date();

        await borrowRecord.save();

        // Populate and return
        const populatedRecord = await BorrowRecord.findById(borrowRecord._id)
          .populate("item_id")
          .populate("approved_by", "email name");

        return {
          success: true,
          message: "Item borrowing confirmed",
          data: populatedRecord,
        };
      } catch (error) {
        console.error("Confirm borrow error:", error);
        set.status = 500;
        return {
          success: false,
          error: "Failed to confirm borrowing",
        };
      }
    },
  )

  // Return item (User only)
  .put("/:id/return", async ({ params, user, set }: BorrowingContext) => {
    try {
      if (!user) {
        set.status = 401;
        return {
          success: false,
          error: "Unauthorized",
        };
      }

      // Find borrow record
      const borrowRecord = await BorrowRecord.findById(params.id);
      if (!borrowRecord) {
        set.status = 404;
        return {
          success: false,
          error: "Borrow request not found",
        };
      }

      // Check if user owns this record (or is manager/admin)
      const isOwner = borrowRecord.user_id.toString() === user._id;
      const isManager = user.role === "manager" || user.role === "admin";

      if (!isOwner && !isManager) {
        set.status = 403;
        return {
          success: false,
          error: "Forbidden",
        };
      }

      // Check if record is in borrowed status
      if (borrowRecord.status !== "borrowed") {
        set.status = 400;
        return {
          success: false,
          error: `Cannot return item with status '${borrowRecord.status}'`,
        };
      }

      // Update status to returned
      borrowRecord.status = "returned";
      borrowRecord.returned_at = new Date();

      await borrowRecord.save();

      // Populate and return
      const populatedRecord = await BorrowRecord.findById(borrowRecord._id)
        .populate("item_id")
        .populate("user_id", "email name")
        .populate("approved_by", "email name");

      return {
        success: true,
        message: "Item returned successfully",
        data: populatedRecord,
      };
    } catch (error) {
      console.error("Return item error:", error);
      set.status = 500;
      return {
        success: false,
        error: "Failed to return item",
      };
    }
  });
