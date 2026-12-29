import mongoose, { Document, Schema } from "mongoose";
import { IAddressDocument } from "./Address";

export interface ICustomerCartItem {
  product: {
    _id: string;
    name?: string;
    banner?: string;
    price?: number;
  };
  unit: number;
}

export interface ICustomerWishlistItem {
  _id: string;
  name?: string;
  desc?: string;
  description?: string;
  banner?: string;
  available?: boolean;
  price?: number;
}

export interface ICustomerOrder {
  _id: string;
  amount?: string;
  date?: Date;
}

export interface ICustomer {
  email: string;
  password: string;
  salt: string;
  phone: string;
  address: Array<Schema.Types.ObjectId | IAddressDocument>;
  cart: ICustomerCartItem[];
  wishlist: ICustomerWishlistItem[];
  orders: ICustomerOrder[];
}

export interface ICustomerDocument extends Document, ICustomer {}

const CustomerSchema = new Schema(
  {
    email: String,
    password: String,
    salt: String,
    phone: String,
    address: [
      { type: Schema.Types.ObjectId, ref: "address", required: true },
    ],
    cart: [
      {
        product: {
          _id: { type: String, required: true },
          name: { type: String },
          banner: { type: String },
          price: { type: Number },
        },
        unit: { type: Number, required: true },
      },
    ],
    wishlist: [
      {
        _id: { type: String, required: true },
        name: { type: String },
        desc: { type: String },
        description: { type: String },
        banner: { type: String },
        available: { type: Boolean },
        price: { type: Number },
      },
    ],
    orders: [
      {
        _id: { type: String, required: true },
        amount: { type: String },
        date: { type: Date, default: Date.now },
      },
    ],
  },
  {
    toJSON: {
      transform(_doc: unknown, ret: Record<string, unknown>) {
        delete ret.password;
        delete ret.salt;
        delete ret.__v;
      },
    },
    timestamps: true,
  }
);

export const CustomerModel = mongoose.model<ICustomerDocument>(
  "customer",
  CustomerSchema
);
