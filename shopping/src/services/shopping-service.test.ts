import { ShoppingRepository } from "../database";
import { ShoppingService } from "./shopping-service";

describe("ShoppingService", () => {
  describe("PlaceOrder", () => {
    test("creates order and returns formatted result", async () => {
      const orderResult = {
        orderId: "ord-1",
        customerId: "cust-1",
        amount: 40,
        status: "received",
      };
      const mockRepo = {
        CreateNewOrder: jest.fn().mockResolvedValue(orderResult),
      } as unknown as ShoppingRepository;

      const service = new ShoppingService(mockRepo);
      const result = await service.PlaceOrder({
        _id: "cust-1",
        txnNumber: "txn-123",
      });

      expect(mockRepo.CreateNewOrder).toHaveBeenCalledWith("cust-1", "txn-123");
      expect(result).toEqual({ data: orderResult });
    });

    test("builds CREATE_ORDER payload", async () => {
      const mockRepo = {} as ShoppingRepository;
      const service = new ShoppingService(mockRepo);
      const order = { orderId: "ord-1", amount: 40 };

      const payload = await service.GetOrderPayload(
        "cust-1",
        order as never,
        "CREATE_ORDER"
      );

      expect(payload).toEqual({
        event: "CREATE_ORDER",
        data: { userId: "cust-1", order },
      });
    });
  });

  describe("SubscribeEvents", () => {
    test("handles REMOVE_FROM_CART event", async () => {
      const mockRepo = {
        AddCartItem: jest.fn().mockResolvedValue({ customerId: "cust-1" }),
      } as unknown as ShoppingRepository;

      const service = new ShoppingService(mockRepo);
      await service.SubscribeEvents(
        JSON.stringify({
          event: "REMOVE_FROM_CART",
          data: {
            userId: "cust-1",
            product: { _id: "prod-1", name: "Apple", price: 10 },
          },
        })
      );

      expect(mockRepo.AddCartItem).toHaveBeenCalledWith(
        "cust-1",
        { _id: "prod-1", name: "Apple", price: 10 },
        0,
        true
      );
    });
  });
});
