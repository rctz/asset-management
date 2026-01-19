import mongoose, { Schema, Document } from 'mongoose';

// Dynamic attributes field - User will input as JSON through UI
export interface IItem extends Document {
  item_name: string;
  part_no: string;
  brand: string;
  quantity: number;
  delivery_info: string;
  budget_type: 'operational' | 'investment' | 'other';
  price: number;
  remark: string;
  images: string[]; // Array of file paths [original, thumbnail, original, thumbnail, ...]
  attributes: Record<string, any>; // Dynamic fields - Simple JSON approach
  createdAt: Date;
  updatedAt: Date;
}

const ItemSchema = new Schema<IItem>({
  item_name: {
    type: String,
    required: true,
    trim: true,
  },
  part_no: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  brand: {
    type: String,
    required: true,
    trim: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  delivery_info: {
    type: String,
    trim: true,
  },
  budget_type: {
    type: String,
    enum: ['operational', 'investment', 'other'],
    required: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  remark: {
    type: String,
    trim: true,
  },
  images: [{
    type: String,
  }], // ['/uploads/items/item-123-1.jpg', '/uploads/thumbnails/item-123-1-thumb.jpg']
  attributes: {
    type: Schema.Types.Mixed,
    default: {},
  },
}, {
  timestamps: true,
});

// Indexes for common queries
ItemSchema.index({ part_no: 1 });
ItemSchema.index({ item_name: 'text' }); // Full-text search
ItemSchema.index({ brand: 1 });
ItemSchema.index({ budget_type: 1 });
ItemSchema.index({ createdAt: -1 });

export default mongoose.model<IItem>('Item', ItemSchema);
