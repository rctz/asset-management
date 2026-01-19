/**
 * Shared Zod Validation Schemas
 *
 * These schemas are shared between frontend and backend to ensure
 * data validation consistency across the application.
 */

import { z } from 'zod';

// ============================================================================
// ENUMS
// ============================================================================

export const BudgetTypeEnum = z.enum(['operational', 'investment', 'other']);

export const BorrowStatusEnum = z.enum(['pending', 'approved', 'borrowed', 'returned', 'rejected']);

export const UserTypeEnum = z.enum(['user', 'manager', 'admin']);

// ============================================================================
// ITEM SCHEMAS
// ============================================================================

export const ItemBaseSchema = z.object({
  item_name: z.string().min(1, 'ชื่ออุปกรณ์ต้องไม่ว่าง'),
  part_no: z.string().min(1, 'Part No. ต้องไม่ว่าง'),
  brand: z.string().min(1, 'ยี่ห้อต้องไม่ว่าง'),
  quantity: z.number().int().min(0, 'จำนวนต้องไม่ติดลบ'),
  delivery_info: z.string().optional(),
  budget_type: BudgetTypeEnum,
  price: z.number().min(0, 'ราคาต้องไม่ติดลบ'),
  remark: z.string().optional(),
  images: z.array(z.string()).optional().default([]),
  attributes: z.record(z.any()).optional().default({}),
});

export const ItemResponseSchema = ItemBaseSchema.extend({
  _id: z.string(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const ItemCreateSchema = ItemBaseSchema.partial({
  images: true,
  attributes: true,
});

export const ItemUpdateSchema = ItemCreateSchema.partial();

// ============================================================================
// BORROW RECORD SCHEMAS
// ============================================================================

export const BorrowRecordBaseSchema = z.object({
  item_id: z.string(),
  user_id: z.string(),
  quantity: z.number().int().min(1, 'จำนวนต้องอย่างน้อย 1 ชิ้น'),
  remark: z.string().optional(),
});

export const BorrowRecordResponseSchema = BorrowRecordBaseSchema.extend({
  _id: z.string(),
  item: ItemResponseSchema.optional(),
  user: z.object({
    _id: z.string(),
    email: z.string(),
    name: z.string().optional(),
  }).optional(),
  approved_by: z.string().optional(),
  approved_at: z.coerce.date().nullable(),
  borrowed_at: z.coerce.date().nullable(),
  returned_at: z.coerce.date().nullable(),
  status: BorrowStatusEnum,
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const BorrowRequestSchema = BorrowRecordBaseSchema.omit({ user_id: true });

export const BorrowApproveSchema = z.object({
  approved: z.boolean(),
  remark: z.string().optional(),
});

// ============================================================================
// USER SCHEMAS
// ============================================================================

export const UserBaseSchema = z.object({
  email: z.string().email('อีเมลไม่ถูกต้อง'),
  name: z.string().min(1, 'ชื่อต้องไม่ว่าง'),
  password: z.string().min(6, 'รหัสผ่านต้องอย่างน้อย 6 ตัวอักษร'),
  role: UserTypeEnum.default('user'),
});

export const UserResponseSchema = UserBaseSchema.extend({
  _id: z.string(),
  password: z.string().optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const UserCreateSchema = UserBaseSchema.omit({ _id: true, createdAt: true, updatedAt: true });

export const UserLoginSchema = UserBaseSchema.pick({ email: true, password: true });

// ============================================================================
// QUERY PARAM SCHEMAS
// ============================================================================

export const ItemQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  search: z.string().optional(),
  brand: z.string().optional(),
  budget_type: BudgetTypeEnum.optional(),
  sort: z.string().default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
});

export const BorrowQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  status: BorrowStatusEnum.optional(),
  sort: z.string().default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
});

// ============================================================================
// TYPES
// ============================================================================

export type Item = z.infer<typeof ItemResponseSchema>;
export type ItemCreate = z.infer<typeof ItemCreateSchema>;
export type ItemUpdate = z.infer<typeof ItemUpdateSchema>;
export type BudgetType = z.infer<typeof BudgetTypeEnum>;
export type BorrowStatus = z.infer<typeof BorrowStatusEnum>;
export type UserType = z.infer<typeof UserTypeEnum>;
export type BorrowRecord = z.infer<typeof BorrowRecordResponseSchema>;
export type BorrowRequest = z.infer<typeof BorrowRequestSchema>;
export type BorrowApprove = z.infer<typeof BorrowApproveSchema>;
export type User = z.infer<typeof UserResponseSchema>;
export type UserCreate = z.infer<typeof UserCreateSchema>;
export type UserLogin = z.infer<typeof UserLoginSchema>;
export type ItemQueryParams = z.infer<typeof ItemQuerySchema>;
export type BorrowQueryParams = z.infer<typeof BorrowQuerySchema>;

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get status badge color class
 */
export function getStatusBadgeColor(status: BorrowStatus): string {
  const colors: Record<BorrowStatus, string> = {
    pending: 'badge-pending',
    approved: 'badge-approved',
    borrowed: 'badge-borrowed',
    returned: 'badge-returned',
    rejected: 'badge-rejected',
  };
  return colors[status];
}

/**
 * Get status label in Thai
 */
export function getStatusLabel(status: BorrowStatus): string {
  const labels: Record<BorrowStatus, string> = {
    pending: 'รออนุมัติ',
    approved: 'อนุมัติแล้ว',
    borrowed: 'ถูกยืม',
    returned: 'คืนแล้ว',
    rejected: 'ปฏิเสธ',
  };
  return labels[status];
}

/**
 * Get budget type label in Thai
 */
export function getBudgetTypeLabel(type: BudgetType): string {
  const labels: Record<BudgetType, string> = {
    operational: 'ค่าใช้จ่ายในการดำเนินงาน',
    investment: 'ค่าลงทุน',
    other: 'อื่นๆ',
  };
  return labels[type];
}

/**
 * Get user role label in Thai
 */
export function getUserRoleLabel(role: UserType): string {
  const labels: Record<UserType, string> = {
    user: 'ผู้ใช้งานทั่วไป',
    manager: 'ผู้จัดการ',
    admin: 'ผู้ดูแลระบบ',
  };
  return labels[role];
}
