import mongoose, { Schema, Document, PopulatedDoc } from "mongoose";
import { IItem } from "./Item";
import { IUser } from "./User";

export type BorrowStatus =
  | "pending"
  | "approved"
  | "borrowed"
  | "returned"
  | "rejected";

export interface IBorrowRecord extends Document {
  item_id: mongoose.Types.ObjectId | IItem;
  user_id: mongoose.Types.ObjectId | IUser;
  quantity: number;
  remark?: string;
  approved_by?: mongoose.Types.ObjectId | IUser;
  approved_at?: Date | null;
  borrowed_at?: Date | null;
  returned_at?: Date | null;
  status: BorrowStatus;
  createdAt: Date;
  updatedAt: Date;
  _originalStatus?: BorrowStatus;
}

const BorrowRecordSchema = new Schema<IBorrowRecord>(
  {
    item_id: {
      type: Schema.Types.ObjectId,
      ref: "Item",
      required: true,
    },
    user_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    remark: {
      type: String,
      trim: true,
    },
    approved_by: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    approved_at: {
      type: Date,
      default: null,
    },
    borrowed_at: {
      type: Date,
      default: null,
    },
    returned_at: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "borrowed", "returned", "rejected"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  },
);

// Indexes for common queries
BorrowRecordSchema.index({ item_id: 1 });
BorrowRecordSchema.index({ user_id: 1 });
BorrowRecordSchema.index({ status: 1 });
BorrowRecordSchema.index({ createdAt: -1 });
BorrowRecordSchema.index({ user_id: 1, status: 1 }); // For fetching user's borrowings by status
BorrowRecordSchema.index({ status: 1, createdAt: -1 }); // For manager dashboard

// Virtual for checking if record can be approved (only pending status)
BorrowRecordSchema.virtual("canBeApproved").get(function () {
  return this.status === "pending";
});

// Virtual for checking if record can be confirmed as borrowed (only approved status)
BorrowRecordSchema.virtual("canBeBorrowed").get(function () {
  return this.status === "approved";
});

// Virtual for checking if record can be returned (only borrowed status)
BorrowRecordSchema.virtual("canBeReturned").get(function () {
  return this.status === "borrowed";
});

// Pre-save middleware to validate status transitions
BorrowRecordSchema.pre("save", function (next) {
  const statusTransitions: Record<BorrowStatus, BorrowStatus[]> = {
    pending: ["approved", "rejected"],
    approved: ["borrowed", "rejected"],
    borrowed: ["returned"],
    returned: [],
    rejected: [],
  };

  // If this is not a new document and status has changed
  if (!this.isNew && this.isModified("status")) {
    const previousStatus =
      ((this as any)._originalStatus as BorrowStatus) || "pending";
    const allowedTransitions = statusTransitions[previousStatus];

    if (!allowedTransitions.includes(this.status)) {
      return next(
        new Error(`Cannot transition from ${previousStatus} to ${this.status}`),
      );
    }
  }

  next();
});

// Store original status for validation
BorrowRecordSchema.pre("save", function (next) {
  if (this.isNew) {
    (this as any)._originalStatus = "pending";
  } else {
    (this as any)._originalStatus = this.get("status");
  }
  next();
});

export default mongoose.model<IBorrowRecord>(
  "BorrowRecord",
  BorrowRecordSchema,
);
