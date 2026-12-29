export interface AuthPayload {
  _id: string;
  email: string;
  iat?: number;
  exp?: number;
}

export interface SignInInput {
  email: string;
  password: string;
}

export interface SignUpInput {
  email: string;
  password: string;
  phone: string;
}

export interface CreateCustomerData {
  email: string;
  password: string;
  phone: string;
  salt: string;
}

export interface AddressInput {
  street: string;
  postalCode: string;
  city: string;
  country: string;
}

export interface CreateAddressData extends AddressInput {
  _id: string;
}

export interface CartProductInput {
  _id: string;
  name: string;
  price: number;
  banner: string;
}

export interface WishlistProductInput {
  _id: string;
  name: string;
  desc?: string;
  description?: string;
  price: number;
  available?: boolean;
  banner: string;
}

export interface OrderInput {
  _id: string;
  amount: string;
  date?: Date;
}

export type CustomerEventName =
  | "ADD_TO_WISHLIST"
  | "REMOVE_FROM_WISHLIST"
  | "ADD_TO_CART"
  | "REMOVE_FROM_CART"
  | "CREATE_ORDER";

export interface CustomerEventData {
  userId: string;
  product?: WishlistProductInput & CartProductInput;
  order?: OrderInput;
  qty?: number;
}

export interface CustomerEventPayload {
  event: CustomerEventName;
  data: CustomerEventData;
}

export interface EventSubscriber {
  SubscribeEvents(payload: string): Promise<void>;
}
