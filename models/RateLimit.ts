import { Schema, model, models, type Model } from "mongoose";

type RateLimitEntry = {
  key: string;
  count: number;
  expiresAt: Date;
};

const rateLimitSchema = new Schema<RateLimitEntry>({
  key: {
    type: String,
    required: true,
    unique: true,
  },

  count: {
    type: Number,
    required: true,
    default: 0,
  },

  expiresAt: {
    type: Date,
    required: true,
    expires: 0,
  },
});

const RateLimit =
  (models.RateLimit as Model<RateLimitEntry> | undefined) ??
  model<RateLimitEntry>("RateLimit", rateLimitSchema);

export default RateLimit;
