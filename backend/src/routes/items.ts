import { Elysia, t } from "elysia";
import { z } from "zod";
import Item from "../models/Item";
import {
  ItemCreateSchema,
  ItemUpdateSchema,
  ItemResponseSchema,
} from "../validators/item.schema";
import {
  saveBase64Image,
  deleteImages,
  isValidBase64Image,
} from "../utils/imageHandler";
import { generateThumbnail } from "../utils/thumbnail";
import path from "path";
import { AuthUser } from "../middleware/auth";

// Upload directories
const UPLOAD_DIR = path.join(process.cwd(), "uploads", "items");
const THUMBNAIL_DIR = path.join(process.cwd(), "uploads", "thumbnails");

// Define context type for routes
interface ItemsContext {
  user?: AuthUser;
  query: any;
  params: any;
  body: any;
  set: any;
}

export const itemsRoutes = new Elysia({ prefix: "/api/items" })
  .get(
    "/",
    async ({ query, set }) => {
      try {
        const {
          page = "1",
          limit = "10",
          search,
          brand,
          budget_type,
          sort = "createdAt",
          order = "desc",
        } = query;

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        // Build query
        const filter: any = {};

        if (search) {
          filter.$or = [
            { item_name: { $regex: search, $options: "i" } },
            { part_no: { $regex: search, $options: "i" } },
          ];
        }

        if (brand) {
          filter.brand = brand;
        }

        if (budget_type) {
          filter.budget_type = budget_type;
        }

        // Build sort
        const sortObj: any = {};
        sortObj[sort] = order === "asc" ? 1 : -1;

        // Execute query
        const [items, total] = await Promise.all([
          Item.find(filter).sort(sortObj).skip(skip).limit(limitNum).lean(),
          Item.countDocuments(filter),
        ]);

        return {
          success: true,
          data: items,
          pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            pages: Math.ceil(total / limitNum),
          },
        };
      } catch (error) {
        console.error("Get items error:", error);
        set.status = 500;
        return {
          success: false,
          error: "Failed to fetch items",
        };
      }
    },
    {
      query: t.Object({
        page: t.Optional(t.String()),
        limit: t.Optional(t.String()),
        search: t.Optional(t.String()),
        brand: t.Optional(t.String()),
        budget_type: t.Optional(t.String()),
        sort: t.Optional(t.String()),
        order: t.Optional(t.String()),
      }),
    },
  )

  .get("/:id", async ({ params, set }) => {
    try {
      const item = await Item.findById(params.id);

      if (!item) {
        set.status = 404;
        return {
          success: false,
          error: "Item not found",
        };
      }

      return {
        success: true,
        data: item,
      };
    } catch (error) {
      console.error("Get item error:", error);
      set.status = 500;
      return {
        success: false,
        error: "Failed to fetch item",
      };
    }
  })

  .post(
    "/",
    async ({ body, user, set }: ItemsContext) => {
      try {
        // Validate request body
        const validatedData = ItemCreateSchema.parse(body) as any;

        // Handle image uploads if provided
        const imagePaths: string[] = [];
        const thumbnailPaths: string[] = [];

        if (validatedData.images && validatedData.images.length > 0) {
          for (let i = 0; i < validatedData.images.length; i++) {
            const base64Image = validatedData.images[i];

            // Validate base64 image
            if (!isValidBase64Image(base64Image)) {
              set.status = 400;
              return {
                success: false,
                error: `Invalid base64 image at index ${i}`,
              };
            }

            // Save original image
            const { originalPath, filename } = await saveBase64Image(
              base64Image,
              `item`,
              UPLOAD_DIR,
            );
            imagePaths.push(originalPath);

            // Generate thumbnail
            try {
              const thumbnailPath = await generateThumbnail(
                originalPath,
                THUMBNAIL_DIR,
              );
              thumbnailPaths.push(thumbnailPath);
            } catch (thumbError) {
              console.error("Failed to generate thumbnail:", thumbError);
              // Continue without thumbnail if generation fails
            }
          }
        }

        // Create item
        const item = new Item({
          ...validatedData,
          images: [...imagePaths, ...thumbnailPaths],
        });

        await item.save();

        set.status = 201;
        return {
          success: true,
          message: "Item created successfully",
          data: item,
        };
      } catch (error) {
        if (error instanceof z.ZodError) {
          set.status = 400;
          return {
            success: false,
            error: "Validation error",
            details: error.errors,
          };
        }

        console.error("Create item error:", error);
        set.status = 500;
        return {
          success: false,
          error: "Failed to create item",
        };
      }
    },
    {
      body: t.Object({
        item_name: t.String(),
        part_no: t.String(),
        brand: t.String(),
        quantity: t.Number(),
        delivery_info: t.Optional(t.String()),
        budget_type: t.Union([
          t.Literal("operational"),
          t.Literal("investment"),
          t.Literal("other"),
        ]),
        price: t.Number(),
        remark: t.Optional(t.String()),
        images: t.Optional(t.Array(t.String())),
        attributes: t.Optional(t.Record(t.String(), t.Any())),
      }),
    },
  )

  .put(
    "/:id",
    async ({ params, body, user, set }: ItemsContext) => {
      try {
        // Validate request body
        const validatedData = ItemUpdateSchema.parse(body) as any;

        // Find existing item
        const existingItem = await Item.findById(params.id);
        if (!existingItem) {
          set.status = 404;
          return {
            success: false,
            error: "Item not found",
          };
        }

        // Handle image updates if provided
        const imagePaths: string[] = [];
        const thumbnailPaths: string[] = [];

        if (validatedData.images && validatedData.images.length > 0) {
          // Delete old images
          if (existingItem.images.length > 0) {
            await deleteImages(existingItem.images);
          }

          // Save new images
          for (let i = 0; i < validatedData.images.length; i++) {
            const base64Image = validatedData.images[i];

            if (!isValidBase64Image(base64Image)) {
              set.status = 400;
              return {
                success: false,
                error: `Invalid base64 image at index ${i}`,
              };
            }

            const { originalPath } = await saveBase64Image(
              base64Image,
              `item`,
              UPLOAD_DIR,
            );
            imagePaths.push(originalPath);

            try {
              const thumbnailPath = await generateThumbnail(
                originalPath,
                THUMBNAIL_DIR,
              );
              thumbnailPaths.push(thumbnailPath);
            } catch (thumbError) {
              console.error("Failed to generate thumbnail:", thumbError);
            }
          }
        }

        // Update item
        const updatedItem = await Item.findByIdAndUpdate(
          params.id,
          {
            ...validatedData,
            ...(imagePaths.length > 0 && {
              images: [...imagePaths, ...thumbnailPaths],
            }),
          },
          { new: true, runValidators: true },
        );

        return {
          success: true,
          message: "Item updated successfully",
          data: updatedItem,
        };
      } catch (error) {
        if (error instanceof z.ZodError) {
          set.status = 400;
          return {
            success: false,
            error: "Validation error",
            details: error.errors,
          };
        }

        console.error("Update item error:", error);
        set.status = 500;
        return {
          success: false,
          error: "Failed to update item",
        };
      }
    },
    {
      body: t.Object({
        item_name: t.Optional(t.String()),
        part_no: t.Optional(t.String()),
        brand: t.Optional(t.String()),
        quantity: t.Optional(t.Number()),
        delivery_info: t.Optional(t.String()),
        budget_type: t.Optional(
          t.Union([
            t.Literal("operational"),
            t.Literal("investment"),
            t.Literal("other"),
          ]),
        ),
        price: t.Optional(t.Number()),
        remark: t.Optional(t.String()),
        images: t.Optional(t.Array(t.String())),
        attributes: t.Optional(t.Record(t.String(), t.Any())),
      }),
    },
  )

  .delete("/:id", async ({ params, user, set }: ItemsContext) => {
    try {
      const item = await Item.findById(params.id);

      if (!item) {
        set.status = 404;
        return {
          success: false,
          error: "Item not found",
        };
      }

      // Delete associated images
      if (item.images.length > 0) {
        await deleteImages(item.images);
      }

      // Delete item
      await Item.findByIdAndDelete(params.id);

      return {
        success: true,
        message: "Item deleted successfully",
      };
    } catch (error) {
      console.error("Delete item error:", error);
      set.status = 500;
      return {
        success: false,
        error: "Failed to delete item",
      };
    }
  });
