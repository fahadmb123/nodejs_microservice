import mongoose, { Document, Schema } from "mongoose";

export interface IAddress {
  street: string;
  postalCode: string;
  city: string;
  country: string;
}

export interface IAddressDocument extends Document, IAddress {}

const AddressSchema = new Schema({
  street: String,
  postalCode: String,
  city: String,
  country: String,
});

export const AddressModel = mongoose.model<IAddressDocument>(
  "address",
  AddressSchema
);
