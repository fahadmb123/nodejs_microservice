import mongoose, { Document, Schema } from "mongoose";
import { ICartItem } from "./Cart";

export interface IOrder {
  orderId: string;
  customerId: string;
  amount: number;
  status: string;
  items: ICartItem[];
}

export interface IOrderDocument extends Document, IOrder {}

const OrderSchema = new Schema(
  {
    orderId: { type: String },
    customerId: { type: String },
    amount: { type: Number },
    status: { type: String },
    items: [
      {
        product: {
          _id: { type: String, required: true },
          name: { type: String },
          desc: { type: String },
          banner: { type: String },
          type: { type: String },
          unit: { type: Number },
          price: { type: Number },
          suplier: { type: String },
        },
        unit: { type: Number, required: true },
      },
    ],
  },
  {
    toJSON: {
      transform(_doc: unknown, ret: Record<string, unknown>) {
        delete ret.__v;
      },
    },
    timestamps: true,
  }
);

export const OrderModel = mongoose.model<IOrderDocument>("order", OrderSchema);
