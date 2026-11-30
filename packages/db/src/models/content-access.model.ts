import mongoose from "mongoose";

const { Schema } = mongoose;

// Persistent anti-extraction quota. A unit is one question body/preview sent to a student. This is
// separate from study analytics: it uses UTC buckets and exists only to detect implausible volume.
export interface ContentAccessDoc {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  day: string;
  count: number;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const contentAccessSchema = new Schema<ContentAccessDoc>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    day: { type: String, required: true },
    count: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

contentAccessSchema.index({ userId: 1, day: 1 }, { unique: true });
contentAccessSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const ContentAccessModel =
  (mongoose.models.ContentAccess as mongoose.Model<ContentAccessDoc> | undefined) ??
  mongoose.model<ContentAccessDoc>("ContentAccess", contentAccessSchema);
