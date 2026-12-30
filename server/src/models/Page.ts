import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IPage extends Document {
  _id: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  parentId: mongoose.Types.ObjectId | null;
  title: string;
  icon: string;
  coverImage: string | null;
  content: Record<string, unknown>;
  plainText: string;
  isFavorite: boolean;
  deletedAt: Date | null;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

const defaultContent = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

const pageSchema = new Schema<IPage>(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    parentId: {
      type: Schema.Types.ObjectId,
      ref: "Page",
      default: null,
      index: true,
    },
    title: {
      type: String,
      trim: true,
      default: "Untitled",
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    icon: {
      type: String,
      trim: true,
      default: "file-text",
      maxlength: [40, "Icon identifier too long"],
    },
    coverImage: {
      type: String,
      default: null,
      maxlength: [500, "Cover URL too long"],
    },
    content: {
      type: Schema.Types.Mixed,
      default: defaultContent,
    },
    plainText: {
      type: String,
      default: "",
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
      index: true,
    },
    version: {
      type: Number,
      default: 1,
      min: 1,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        const safe = ret as Record<string, unknown>;
        delete safe.__v;
        return safe;
      },
    },
  }
);

pageSchema.index({ ownerId: 1, deletedAt: 1, updatedAt: -1 });
pageSchema.index({ ownerId: 1, parentId: 1, deletedAt: 1 });
pageSchema.index({ title: "text", plainText: "text" });

export const Page: Model<IPage> =
  mongoose.models.Page ?? mongoose.model<IPage>("Page", pageSchema);
