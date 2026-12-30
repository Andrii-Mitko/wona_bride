import mongoose, { Schema, models } from "mongoose";

const OrderSchema = new Schema(
  {
    customer: {
      name: {
        type: String,
        required: true,
      },

      phone: {
        type: String,
        required: true,
      },

      email: {
        type: String,
        required: true,
      },

      comment: {
        type: String,
      },
    },

    items: [
      {
        dressId: {
          type: String,
          required: true,
        },

        name: {
          type: String,
          required: true,
        },

        size: {
          type: String,
          required: true,
        },

        color: {
          type: String,
        },

        price: {
          type: Number,
          required: true,
        },
      },
    ],

    delivery: {
      method: {
        type: String,
      },

      city: {
        type: String,
      },

      address: {
        type: String,
      },
    },

    payment: {
      type: String,
    },

    total: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["new", "confirmed", "completed", "cancelled"],
      default: "new",
    },

    idempotencyKey: {
      type: String,
      unique: true,
      sparse: true,
    },
  },
  {
    timestamps: true,
  },
);

const Order = models.Order || mongoose.model("Order", OrderSchema);

export default Order;
