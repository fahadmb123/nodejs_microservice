import { IProductDocument, ProductRepository } from "../database";
import {
  CreateProductInput,
  ProductEventName,
  ProductEventPayload,
  ProductEventRequest,
} from "../types";
import { FormateData } from "../utils";

export { IProductDocument };

export type ProductPayloadResult =
  | ProductEventPayload<IProductDocument>
  | { error: string };

export class ProductService {
  private readonly repository: ProductRepository;

  constructor(repository: ProductRepository = new ProductRepository()) {
    this.repository = repository;
  }

  async CreateProduct(productInputs: CreateProductInput) {
    const productResult = await this.repository.CreateProduct(productInputs);
    return FormateData(productResult);
  }

  async GetProducts() {
    const products = await this.repository.Products();

    const categories: Record<string, string> = {};
    for (const { type } of products) {
      if (type) {
        categories[type] = type;
      }
    }

    return FormateData({
      products,
      categories: Object.keys(categories),
    });
  }

  async GetProductDescription(productId: string) {
    const product = await this.repository.FindById(productId);
    return FormateData(product);
  }

  async GetProductsByCategory(category: string) {
    const products = await this.repository.FindByCategory(category);
    return FormateData(products);
  }

  async GetSelectedProducts(selectedIds: string[]) {
    const products = await this.repository.FindSelectedProducts(selectedIds);
    return FormateData(products);
  }

  async GetProductPayload(
    userId: string,
    { productId, qty }: ProductEventRequest,
    event: ProductEventName
  ): Promise<{ data: ProductPayloadResult }> {
    const product = await this.repository.FindById(productId);

    if (product) {
      const payload: ProductEventPayload<IProductDocument> = {
        event,
        data: { userId, product, qty },
      };
      return FormateData(payload);
    }

    return FormateData({ error: "No product Available" });
  }
}
