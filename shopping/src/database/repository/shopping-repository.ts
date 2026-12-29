import { v4 as uuidv4 } from "uuid";
import { ShoppingProductInput } from "../../types";
import {
  CartModel,
  ICartDocument,
  IOrderDocument,
  OrderModel,
} from "../models";

export class ShoppingRepository {
  async Orders(customerId: string): Promise<IOrderDocument[]> {
    return OrderModel.find({ customerId });
  }

  async Cart(customerId: string): Promise<ICartDocument[]> {
    const cartItems = await CartModel.find({ customerId });

    if (cartItems) {
      return cartItems;
    }

    throw new Error("Data Not found!");
  }

  async AddCartItem(
    customerId: string,
    item: ShoppingProductInput,
    qty: number,
    isRemove: boolean
  ): Promise<ICartDocument> {
    const cart = await CartModel.findOne({ customerId });
    const { _id } = item;

    if (cart) {
      const cartItems = cart.items;
      const existingIndex = cartItems.findIndex(
        (cartItem) => cartItem.product._id.toString() === _id.toString()
      );

      if (existingIndex !== -1) {
        if (isRemove) {
          cartItems.splice(existingIndex, 1);
        } else {
          cartItems[existingIndex].unit = qty;
        }
      } else if (!isRemove) {
        cartItems.push({ product: { ...item }, unit: qty });
      }

      cart.items = cartItems;
      return cart.save();
    }

    return CartModel.create({
      customerId,
      items: [{ product: { ...item }, unit: qty }],
    });
  }

  async CreateNewOrder(
    customerId: string,
    _txnId: string
  ): Promise<IOrderDocument | Record<string, never>> {
    const cart = await CartModel.findOne({ customerId });

    if (cart) {
      let amount = 0;
      const cartItems = cart.items;

      if (cartItems.length > 0) {
        for (const item of cartItems) {
          amount += Number(item.product.price ?? 0) * Number(item.unit ?? 0);
        }

        const orderId = uuidv4();
        const order = new OrderModel({
          orderId,
          customerId,
          amount,
          status: "received",
          items: cartItems,
        });

        cart.items = [];

        const orderResult = await order.save();
        await cart.save();
        return orderResult;
      }
    }

    return {};
  }
}
