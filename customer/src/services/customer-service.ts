import { CustomerRepository } from "../database";
import {
  AddressInput,
  CartProductInput,
  CustomerEventPayload,
  EventSubscriber,
  OrderInput,
  SignInInput,
  SignUpInput,
  WishlistProductInput,
} from "../types";
import {
  FormateData,
  GeneratePassword,
  GenerateSalt,
  GenerateSignature,
  ValidatePassword,
} from "../utils";

export class CustomerService implements EventSubscriber {
  private readonly repository: CustomerRepository;

  constructor(repository: CustomerRepository = new CustomerRepository()) {
    this.repository = repository;
  }

  async SignIn(userInputs: SignInInput) {
    const { email, password } = userInputs;
    const existingCustomer = await this.repository.FindCustomer({ email });

    if (existingCustomer) {
      const validPassword = await ValidatePassword(
        password,
        existingCustomer.password,
        existingCustomer.salt
      );
      if (validPassword) {
        const token = await GenerateSignature({
          email: existingCustomer.email,
          _id: String(existingCustomer._id),
        });
        return FormateData({ id: String(existingCustomer._id), token });
      }
    }

    return FormateData(null);
  }

  async SignUp(userInputs: SignUpInput) {
    const { email, password, phone } = userInputs;

    const salt = await GenerateSalt();
    const userPassword = await GeneratePassword(password, salt);

    const existingCustomer = await this.repository.CreateCustomer({
      email,
      password: userPassword,
      phone,
      salt,
    });

    const token = await GenerateSignature({
      email,
      _id: String(existingCustomer._id),
    });
    return FormateData({ id: String(existingCustomer._id), token });
  }

  async AddNewAddress(_id: string, userInputs: AddressInput) {
    const { street, postalCode, city, country } = userInputs;
    const addressResult = await this.repository.CreateAddress({
      _id,
      street,
      postalCode,
      city,
      country,
    });

    return FormateData(addressResult);
  }

  async GetProfile({ _id }: { _id: string }) {
    const existingCustomer = await this.repository.FindCustomerById({
      id: _id,
    });
    return FormateData(existingCustomer);
  }

  async GetShopingDetails(id: string) {
    const existingCustomer = await this.repository.FindCustomerById({ id });

    if (existingCustomer) {
      return FormateData(existingCustomer);
    }
    return FormateData({ msg: "Error" });
  }

  async GetWishList(customerId: string) {
    const wishListItems = await this.repository.Wishlist(customerId);
    return FormateData(wishListItems);
  }

  async AddToWishlist(customerId: string, product: WishlistProductInput) {
    const wishlistResult = await this.repository.AddWishlistItem(
      customerId,
      product
    );
    return FormateData(wishlistResult);
  }

  async ManageCart(
    customerId: string,
    product: CartProductInput,
    qty: number,
    isRemove: boolean
  ) {
    const cartResult = await this.repository.AddCartItem(
      customerId,
      product,
      qty,
      isRemove
    );
    return FormateData(cartResult);
  }

  async ManageOrder(customerId: string, order: OrderInput) {
    const orderResult = await this.repository.AddOrderToProfile(
      customerId,
      order
    );
    return FormateData(orderResult);
  }

  async SubscribeEvents(payload: string): Promise<void> {
    console.log("Triggering.... Customer Events");

    const parsed = JSON.parse(payload) as CustomerEventPayload;
    const { event, data } = parsed;
    const { userId, product, order, qty } = data;

    switch (event) {
      case "ADD_TO_WISHLIST":
      case "REMOVE_FROM_WISHLIST":
        if (product) {
          await this.AddToWishlist(userId, product);
        }
        break;
      case "ADD_TO_CART":
        if (product) {
          await this.ManageCart(userId, product, qty ?? 1, false);
        }
        break;
      case "REMOVE_FROM_CART":
        if (product) {
          await this.ManageCart(userId, product, qty ?? 0, true);
        }
        break;
      case "CREATE_ORDER":
        if (order) {
          await this.ManageOrder(userId, order);
        }
        break;
      default:
        break;
    }
  }
}
