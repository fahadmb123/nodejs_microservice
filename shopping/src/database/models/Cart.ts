import mongoose, { Document, Schema } from "mongoose";
import { ShoppingProductInput } from "../../types";

export interface ICartItem {
  product: ShoppingProductInput;
  unit: number;
}

export interface ICart {
  customerId: string;
  items: ICartItem[];
}

export interface ICartDocument extends Document, ICart {}

const CartSchema = new Schema({
  customerId: { type: String },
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
});

export const CartModel = mongoose.model<ICartDocument>("cart", CartSchema);
