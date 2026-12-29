export interface AuthPayload {
  _id: string;
  email: string;
  iat?: number;
  exp?: number;
}

export interface CreateProductInput {
  name: string;
  desc: string;
  type: string;
  unit: number;
  price: number;
  available: boolean;
  suplier: string;
  banner: string;
}

export type ProductEventName =
  | "ADD_TO_WISHLIST"
  | "REMOVE_FROM_WISHLIST"
  | "ADD_TO_CART"
  | "REMOVE_FROM_CART";

export interface ProductEventRequest {
  productId: string;
  qty?: number;
}

export interface ProductEventPayload<TProduct = unknown> {
  event: ProductEventName;
  data: {
    userId: string;
    product: TProduct;
    qty?: number;
  };
}
