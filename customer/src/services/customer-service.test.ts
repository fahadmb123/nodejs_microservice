import { CustomerRepository } from "../database";
import { CustomerService } from "./customer-service";
import * as utils from "../utils";

describe("CustomerService", () => {
  describe("SignIn", () => {
    test("returns token for valid credentials", async () => {
      const mockRepo = {
        FindCustomer: jest.fn().mockResolvedValue({
          _id: "cust-1",
          email: "user@example.com",
          password: "hashed-password",
          salt: "salt-1",
        }),
      } as unknown as CustomerRepository;

      jest.spyOn(utils, "ValidatePassword").mockResolvedValue(true);
      jest.spyOn(utils, "GenerateSignature").mockResolvedValue("jwt-token");

      const service = new CustomerService(mockRepo);
      const result = await service.SignIn({
        email: "user@example.com",
        password: "secret",
      });

      expect(result).toEqual({
        data: { id: "cust-1", token: "jwt-token" },
      });
    });

    test("throws when user does not exist", async () => {
      const mockRepo = {
        FindCustomer: jest.fn().mockResolvedValue(null),
      } as unknown as CustomerRepository;

      const service = new CustomerService(mockRepo);
      await expect(
        service.SignIn({ email: "missing@example.com", password: "secret" })
      ).rejects.toThrow("Data Not found!");
    });
  });

  describe("SubscribeEvents", () => {
    test("handles ADD_TO_CART event", async () => {
      const mockRepo = {
        AddCartItem: jest.fn().mockResolvedValue({ _id: "cust-1" }),
      } as unknown as CustomerRepository;

      const service = new CustomerService(mockRepo);
      await service.SubscribeEvents(
        JSON.stringify({
          event: "ADD_TO_CART",
          data: {
            userId: "cust-1",
            product: {
              _id: "prod-1",
              name: "Apple",
              price: 10,
              banner: "apple.png",
            },
            qty: 2,
          },
        })
      );

      expect(mockRepo.AddCartItem).toHaveBeenCalledWith(
        "cust-1",
        { _id: "prod-1", name: "Apple", price: 10, banner: "apple.png" },
        2,
        false
      );
    });
  });
});
