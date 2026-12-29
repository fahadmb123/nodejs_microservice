import mongoose, { Document, Schema } from "mongoose";

export interface IProduct {
  name: string;
  desc: string;
  banner: string;
  type: string;
  unit: number;
  price: number;
  available: boolean;
  suplier: string;
}

export interface IProductDocument extends Document, IProduct {}

const ProductSchema = new Schema({
  name: String,
  desc: String,
  banner: String,
  type: String,
  unit: Number,
  price: Number,
  available: Boolean,
  suplier: String,
});

export const ProductModel = mongoose.model<IProductDocument>(
  "product",
  ProductSchema
);
