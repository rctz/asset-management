import { z } from "zod";

// Enum definitions
export const BudgetTypeEnum = z.enum(["operational", "investment", "other"]);

export const BorrowStatusEnum = z.enum([
  "pending",
  "approved",
  "borrowed",
  "returned",
  "rejected",
]);

export const UserTypeEnum = z.enum(["user", "manager", "admin"]);

// Base schema for Item (Fixed fields)
export const ItemBaseSchema = z.object({
  item_name: z.string().min(1, "ชื่ออุปกรณ์ต้องไม่ว่าง"),
  part_no: z.string().min(1, "Part No. ต้องไม่ว่าง"),
  brand: z.string().min(1, "ยี่ห้อต้องไม่ว่าง"),
  quantity: z.number().int().min(0, "จำนวนต้องไม่ติดลบ"),
  delivery_info: z.string().optional(),
  budget_type: BudgetTypeEnum,
  price: z.number().min(0, "ราคาต้องไม่ติดลบ"),
  remark: z.string().optional(),
  images: z.array(z.string()).optional().default([]),
  attributes: z.record(z.any()).optional().default({}), // Dynamic fields (JSON)
});

// Schema for API Response (includes _id, timestamps)
export const ItemResponseSchema = ItemBaseSchema.extend({
  _id: z.string(),
  createdAt: z.string().or(z.date()),
  updatedAt: z.string().or(z.date()),
});

// Schema for Create/Update
export const ItemCreateSchema = ItemBaseSchema;
export const ItemUpdateSchema = ItemBaseSchema.partial();

// TypeScript types inferred from Zod
export type Item = z.infer<typeof ItemResponseSchema>;
export type ItemCreate = z.infer<typeof ItemCreateSchema>;
export type ItemUpdate = z.infer<typeof ItemUpdateSchema>;
export type BudgetType = z.infer<typeof BudgetTypeEnum>;
export type BorrowStatus = z.infer<typeof BorrowStatusEnum>;
export type UserType = z.infer<typeof UserTypeEnum>;

// Borrow Record Schemas
export const BorrowRecordBaseSchema = z.object({
  item_id: z.string(),
  user_id: z.string(),
  quantity: z.number().int().min(1, "จำนวนต้องอย่างน้อย 1 ชิ้น"),
  remark: z.string().optional(),
});

export const BorrowRecordResponseSchema = BorrowRecordBaseSchema.extend({
  _id: z.string(),
  item: ItemResponseSchema.optional(), // Populated item
  user: z
    .object({
      _id: z.string(),
      email: z.string(),
      name: z.string().optional(),
    })
    .optional(),
  approved_by: z.string().optional(),
  approved_at: z.string().or(z.date()).nullable(),
  borrowed_at: z.string().or(z.date()).nullable(),
  returned_at: z.string().or(z.date()).nullable(),
  status: BorrowStatusEnum,
  createdAt: z.string().or(z.date()),
  updatedAt: z.string().or(z.date()),
});

export const BorrowRequestSchema = BorrowRecordBaseSchema;
export const BorrowApproveSchema = z.object({
  approved: z.boolean(),
  remark: z.string().optional(),
});

export type BorrowRecord = z.infer<typeof BorrowRecordResponseSchema>;
export type BorrowRequest = z.infer<typeof BorrowRequestSchema>;
export type BorrowApprove = z.infer<typeof BorrowApproveSchema>;

// User Schemas
export const UserBaseSchema = z.object({
  email: z.string().email("อีเมลไม่ถูกต้อง"),
  name: z.string().min(1, "ชื่อต้องไม่ว่าง"),
  password: z.string().min(6, "รหัสผ่านต้องอย่างน้อย 6 ตัวอักษร"),
  role: UserTypeEnum.default("user"),
});

export const UserResponseSchema = UserBaseSchema.extend({
  _id: z.string(),
  password: z.string().optional(), // Optional in response
  createdAt: z.string().or(z.date()),
  updatedAt: z.string().or(z.date()),
});

export const UserCreateSchema = UserBaseSchema;
export const UserLoginSchema = UserBaseSchema.pick({
  email: true,
  password: true,
});

export type User = z.infer<typeof UserResponseSchema>;
export type UserCreate = z.infer<typeof UserCreateSchema>;
export type UserLogin = z.infer<typeof UserLoginSchema>;
