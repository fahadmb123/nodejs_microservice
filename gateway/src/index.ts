import cors from "cors";
import express, { Express } from "express";
import proxy from "express-http-proxy";

const app: Express = express();
const PORT = Number(process.env.PORT) || 8000;

app.use(cors());
app.use(express.json());

app.use("/customer", proxy("http://localhost:8001"));
app.use("/shopping", proxy("http://localhost:8003"));
app.use("/", proxy("http://localhost:8002"));

app.listen(PORT, () => {
  console.log(`Gateway is Listening to Port ${PORT}`);
});
