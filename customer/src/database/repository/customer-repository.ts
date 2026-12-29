import {
  CartProductInput,
  CreateAddressData,
  CreateCustomerData,
  OrderInput,
  WishlistProductInput,
} from "../../types";
import {
  AddressModel,
  CustomerModel,
  ICustomerDocument,
  ICustomerWishlistItem,
} from "../models";

export class CustomerRepository {
  async CreateCustomer({
    email,
    password,
    phone,
    salt,
  }: CreateCustomerData): Promise<ICustomerDocument> {
    const customer = new CustomerModel({
      email,
      password,
      salt,
      phone,
      address: [],
    });

    return customer.save();
  }

  async CreateAddress({
    _id,
    street,
    postalCode,
    city,
    country,
  }: CreateAddressData): Promise<ICustomerDocument> {
    const profile = await CustomerModel.findById(_id);

    if (!profile) {
      throw new Error("Customer not found!");
    }

    const newAddress = new AddressModel({
      street,
      postalCode,
      city,
      country,
    });

    await newAddress.save();
    profile.address.push(newAddress);

    return profile.save();
  }

  async FindCustomer({
    email,
  }: {
    email: string;
  }): Promise<ICustomerDocument | null> {
    return CustomerModel.findOne({ email });
  }

  async FindCustomerById({
    id,
  }: {
    id: string;
  }): Promise<ICustomerDocument | null> {
    return CustomerModel.findById(id).populate("address");
  }

  async Wishlist(customerId: string): Promise<ICustomerWishlistItem[]> {
    const profile = await CustomerModel.findById(customerId).populate(
      "wishlist"
    );

    if (!profile) {
      throw new Error("Customer not found!");
    }

    return profile.wishlist;
  }

  async AddWishlistItem(
    customerId: string,
    { _id, name, desc, description, price, available, banner }: WishlistProductInput
  ): Promise<ICustomerWishlistItem[]> {
    const product: ICustomerWishlistItem = {
      _id,
      name,
      desc,
      description,
      price,
      available,
      banner,
    };

    const profile = await CustomerModel.findById(customerId).populate(
      "wishlist"
    );

    if (!profile) {
      throw new Error("Customer not found!");
    }

    const wishlist = profile.wishlist;
    const existingIndex = wishlist.findIndex(
      (item) => item._id.toString() === product._id.toString()
    );

    if (existingIndex !== -1) {
      wishlist.splice(existingIndex, 1);
    } else {
      wishlist.push(product);
    }

    profile.wishlist = wishlist;
    const profileResult = await profile.save();
    return profileResult.wishlist;
  }

  async AddCartItem(
    customerId: string,
    { _id, name, price, banner }: CartProductInput,
    qty: number,
    isRemove: boolean
  ): Promise<ICustomerDocument> {
    const profile = await CustomerModel.findById(customerId).populate("cart");

    if (!profile) {
      throw new Error("Unable to add to cart!");
    }

    const cartItems = profile.cart;
    const existingIndex = cartItems.findIndex(
      (item) => item.product._id.toString() === _id.toString()
    );

    if (existingIndex !== -1) {
      if (isRemove) {
        cartItems.splice(existingIndex, 1);
      } else {
        cartItems[existingIndex].unit = qty;
      }
    } else if (!isRemove) {
      cartItems.push({
        product: { _id, name, price, banner },
        unit: qty,
      });
    }

    profile.cart = cartItems;
    return profile.save();
  }

  async AddOrderToProfile(
    customerId: string,
    order: OrderInput
  ): Promise<ICustomerDocument> {
    const profile = await CustomerModel.findById(customerId);

    if (!profile) {
      throw new Error("Unable to add to order!");
    }

    if (!profile.orders) {
      profile.orders = [];
    }
    profile.orders.push(order);
    profile.cart = [];

    return profile.save();
  }
}
