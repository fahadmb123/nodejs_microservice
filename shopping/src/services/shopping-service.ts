import { IOrderDocument, ShoppingRepository } from "../database";
import {
  EventSubscriber,
  PlaceOrderInput,
  ShoppingEventPayload,
  ShoppingProductInput,
} from "../types";
import { FormateData } from "../utils";

export type OrderData = IOrderDocument | Record<string, never>;

export type OrderEventPayload =
  | {
      event: string;
      data: {
        userId: string;
        order: OrderData;
      };
    }
  | { error: string };

export class ShoppingService implements EventSubscriber {
  private readonly repository: ShoppingRepository;

  constructor(repository: ShoppingRepository = new ShoppingRepository()) {
    this.repository = repository;
  }

  async GetCart({ _id }: { _id: string }) {
    const cartItems = await this.repository.Cart(_id);
    return FormateData(cartItems);
  }

  async PlaceOrder(userInput: PlaceOrderInput) {
    const { _id, txnNumber } = userInput;
    const orderResult = await this.repository.CreateNewOrder(_id, txnNumber);
    return FormateData(orderResult);
  }

  async GetOrders(customerId: string) {
    const orders = await this.repository.Orders(customerId);
    return FormateData(orders);
  }

  async GetOrderDetails({
    _id,
    orderId,
  }: {
    _id: string;
    orderId?: string;
  }) {
    const orders = await this.repository.Orders(_id);
    if (orderId) {
      return FormateData(orders.filter((order) => order.orderId === orderId));
    }
    return FormateData(orders);
  }

  async ManageCart(
    customerId: string,
    item: ShoppingProductInput,
    qty: number,
    isRemove: boolean
  ) {
    const cartResult = await this.repository.AddCartItem(
      customerId,
      item,
      qty,
      isRemove
    );
    return FormateData(cartResult);
  }

  async SubscribeEvents(payload: string): Promise<void> {
    const parsed = JSON.parse(payload) as ShoppingEventPayload;
    const { event, data } = parsed;
    const { userId, product, qty } = data;

    switch (event) {
      case "ADD_TO_CART":
        await this.ManageCart(userId, product, qty ?? 1, false);
        break;
      case "REMOVE_FROM_CART":
        await this.ManageCart(userId, product, qty ?? 0, true);
        break;
      default:
        break;
    }
  }

  async GetOrderPayload(
    userId: string,
    order: OrderData,
    event: string
  ): Promise<OrderEventPayload> {
    if (order) {
      return {
        event,
        data: { userId, order },
      };
    }
    return { error: "No Order Available" };
  }
}
