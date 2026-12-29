import { ProductRepository } from "../database";
import { ProductService } from "./product-service";

describe("ProductService", () => {
  describe("CreateProduct", () => {
    test("creates and formats product", async () => {
      const productInput = {
        name: "Olive Oil",
        desc: "Extra virgin",
        type: "oils",
        unit: 1,
        price: 15,
        available: true,
        suplier: "Golden Oils",
        banner: "olive.png",
      };
      const savedProduct = { _id: "prod-1", ...productInput };
      const mockRepo = {
        CreateProduct: jest.fn().mockResolvedValue(savedProduct),
      } as unknown as ProductRepository;

      const service = new ProductService(mockRepo);
      const result = await service.CreateProduct(productInput);

      expect(mockRepo.CreateProduct).toHaveBeenCalledWith(productInput);
      expect(result).toEqual({ data: savedProduct });
    });

    test("builds event payload when product exists", async () => {
      const product = { _id: "prod-1", name: "Olive Oil", price: 15 };
      const mockRepo = {
        FindById: jest.fn().mockResolvedValue(product),
      } as unknown as ProductRepository;

      const service = new ProductService(mockRepo);
      const result = await service.GetProductPayload(
        "cust-1",
        { productId: "prod-1", qty: 3 },
        "ADD_TO_CART"
      );

      expect(result).toEqual({
        data: {
          event: "ADD_TO_CART",
          data: { userId: "cust-1", product, qty: 3 },
        },
      });
    });
  });

  describe("GetProducts", () => {
    test("extracts unique categories", async () => {
      const products = [
        { _id: "1", type: "fruits" },
        { _id: "2", type: "fruits" },
        { _id: "3", type: "vegetables" },
      ];
      const mockRepo = {
        Products: jest.fn().mockResolvedValue(products),
      } as unknown as ProductRepository;

      const service = new ProductService(mockRepo);
      const result = await service.GetProducts();

      expect(result).toEqual({
        data: {
          products,
          categories: ["fruits", "vegetables"],
        },
      });
    });
  });
});
