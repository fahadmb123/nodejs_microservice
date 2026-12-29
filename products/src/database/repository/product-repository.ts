import { CreateProductInput } from "../../types";
import { IProductDocument, ProductModel } from "../models";

export class ProductRepository {
  async CreateProduct({
    name,
    desc,
    type,
    unit,
    price,
    available,
    suplier,
    banner,
  }: CreateProductInput): Promise<IProductDocument> {
    const product = new ProductModel({
      name,
      desc,
      type,
      unit,
      price,
      available,
      suplier,
      banner,
    });

    return product.save();
  }

  async Products(): Promise<IProductDocument[]> {
    return ProductModel.find();
  }

  async FindById(id: string): Promise<IProductDocument | null> {
    return ProductModel.findById(id);
  }

  async FindByCategory(category: string): Promise<IProductDocument[]> {
    return ProductModel.find({ type: category });
  }

  async FindSelectedProducts(
    selectedIds: string[]
  ): Promise<IProductDocument[]> {
    return ProductModel.find()
      .where("_id")
      .in(selectedIds.map((_id) => _id))
      .exec();
  }
}
