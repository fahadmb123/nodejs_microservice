import mongoose, { ConnectOptions } from "mongoose";
import { DB_URL } from "../config";

const databaseConnection = async (): Promise<void> => {
  try {
    await mongoose.connect(DB_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      useCreateIndex: true,
    } as ConnectOptions);
    console.log("Db Connected");
  } catch (error) {
    console.log("Error ============");
    console.log(error);
  }
};

export default databaseConnection;
