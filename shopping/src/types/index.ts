export interface AuthPayload {
  _id: string;
  email: string;
  iat?: number;
  exp?: number;
}

export interface ShoppingProductInput {
  _id: string;
  name?: string;
  desc?: string;
  banner?: string;
  type?: string;
  unit?: number;
  price?: number;
  suplier?: string;
}

export interface PlaceOrderInput {
  _id: string;
  txnNumber: string;
}

export type ShoppingEventName = "ADD_TO_CART" | "REMOVE_FROM_CART";

export interface ShoppingEventPayload {
  event: ShoppingEventName;
  data: {
    userId: string;
    product: ShoppingProductInput;
    qty?: number;
  };
}

export interface EventSubscriber {
  SubscribeEvents(payload: string): Promise<void>;
}
