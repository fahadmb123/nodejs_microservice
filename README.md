# TypeScript Microservices — Online Shopping Architecture

An event-driven e-commerce backend built with **TypeScript**, **Node.js**, and **Express**, split into independent **Customer**, **Products**, and **Shopping** microservices. Services communicate asynchronously through **RabbitMQ**, store domain data in **MongoDB**, and sit behind an **Nginx** reverse proxy (with an optional Express API Gateway for local development).

## Architecture

```mermaid
flowchart LR
    Client["Client"] --> Proxy["Nginx Proxy (:80) / Gateway (:8000)"]
    Proxy -->|"/customer/*"| Customer["Customer Service (:8001)"]
    Proxy -->|"/*"| Products["Products Service (:8002)"]
    Proxy -->|"/shopping/*"| Shopping["Shopping Service (:8003)"]

    Customer --> Mongo[("MongoDB (:27017 / :27018)")]
    Products --> Mongo
    Shopping --> Mongo

    Products -- "Publish events" --> RMQ["RabbitMQ (:5672) - ONLINE_STORE"]
    Shopping -- "Publish events" --> RMQ
    RMQ -- "Subscribe events" --> Customer
    RMQ -- "Subscribe events" --> Shopping
```

## Project Structure

```text
.
├── customer/            # TypeScript service: auth, profiles, addresses, wishlist/cart/order projections
├── products/            # TypeScript service: product catalog, categories, event publishing
├── shopping/            # TypeScript service: shopping cart and order management
├── gateway/             # TypeScript service: optional Express HTTP proxy for local dev (port 8000)
├── proxy/               # Nginx reverse proxy configuration (port 80)
├── __Episodes/          # Archived episode snapshots and sample CI/CD workflows
└── docker-compose.yml   # Full multi-container orchestration
```

Each service (`customer`, `products`, `shopping`, `gateway`) is written in strict TypeScript (`src/**/*.ts`) with `tsconfig.json` and `tsconfig.build.json`, compiling to `dist/`.

## Services & Ports

| Service | Container | Port (Host → Container) | Database / Role |
| :--- | :--- | :--- | :--- |
| **Nginx Proxy** | `nginx-proxy` | `80:80` | Reverse proxy routing `/`, `/customer`, `/shopping` |
| **Express Gateway** | *(local only)* | `8000` | Local proxy alternative (`gateway/src/index.ts`) |
| **Customer Service** | `customer` | `8001:8001` | MongoDB (`msytt_customer`) |
| **Products Service** | `products` | `8002:8002` | MongoDB (`msytt_product`) |
| **Shopping Service** | `shopping` | `8003:8003` | MongoDB (`msytt_shopping`) |
| **MongoDB** | `nosql-db` | `27018:27017` | Persists data to `./db/` |
| **RabbitMQ** | `rabbitmq` | `5672:5672` | AMQP message broker |

## Event-Driven Messaging

All asynchronous events are published through the `ONLINE_STORE` RabbitMQ exchange:

| Event | Publisher | Consumer(s) |
| :--- | :--- | :--- |
| `ADD_TO_WISHLIST` | `products` | `customer` (`customer_service`) |
| `REMOVE_FROM_WISHLIST` | `products` | `customer` (`customer_service`) |
| `ADD_TO_CART` | `products` | `customer` (`customer_service`), `shopping` (`shopping_service`) |
| `REMOVE_FROM_CART` | `products` | `customer` (`customer_service`), `shopping` (`shopping_service`) |
| `CREATE_ORDER` | `shopping` | `customer` (`customer_service`) |

## Getting Started

### Option 1: Docker Compose (Recommended)

Make sure [Docker](https://www.docker.com/) is running, then build and start the stack from the repository root:

```bash
docker compose up --build
```

Each service container installs dependencies, compiles TypeScript (`npm run build`), and starts `dist/index.js`. Once running, the API is accessible through Nginx at `http://localhost` (or directly on ports `8001`, `8002`, and `8003`).

### Option 2: Run Services Locally

Each microservice ships with a `.env.dev` file configured for Docker networking (`mongodb://nosql-db/...` and `amqp://rabbitmq:5672`). When running the Node.js services directly on your host machine:

1. Start MongoDB and RabbitMQ (for example, via `docker compose up nosql-db rabbitmq`).
2. Update `MONGODB_URI` (e.g., `mongodb://localhost:27018/...`) and `MSG_QUEUE_URL` (`amqp://localhost:5672`) in each service's `.env.dev` file to match your local host ports.
3. Install dependencies and start each service in TypeScript watch mode (`tsx watch src/index.ts`):

   ```bash
   cd customer && npm install && npm run dev
   cd products && npm install && npm run dev
   cd shopping && npm install && npm run dev
   cd gateway  && npm install && npm run dev
   ```

   To typecheck or compile to `dist/`:

   ```bash
   npm run typecheck
   npm run build
   npm start
   ```

### Running Tests

Each service includes a TypeScript Jest (`ts-jest`) test suite:

```bash
cd customer && npm test
cd products && npm test
cd shopping && npm test
```

## API Endpoints

Routes below reflect paths exposed through the Nginx proxy (`http://localhost`) or Express gateway (`http://localhost:8000`). Endpoints marked **[Auth]** require a JWT bearer token via `Authorization: Bearer <token>`.

### Customer (`/customer`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/customer/signup` | — | Register a new customer |
| `POST` | `/customer/login` | — | Log in and receive a JWT |
| `POST` | `/customer/address` | Auth | Add a shipping address |
| `GET` | `/customer/profile` | Auth | Get customer profile |
| `GET` | `/customer/shoping-details` | Auth | Get customer cart, orders, and wishlist details |
| `GET` | `/customer/wishlist` | Auth | Get customer wishlist |
| `GET` | `/customer/whoami` | — | Service health / identity check |

### Products (`/`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | — | List all products and categories |
| `POST` | `/product/create` | — | Create a new product |
| `GET` | `/category/:type` | — | Get products by category |
| `GET` | `/:id` | — | Get product details by ID |
| `POST` | `/ids` | — | Get selected products by ID array |
| `PUT` | `/wishlist` | Auth | Add a product to wishlist (publishes event) |
| `DELETE` | `/wishlist/:id` | Auth | Remove a product from wishlist (publishes event) |
| `PUT` | `/cart` | Auth | Add a product to cart (publishes event) |
| `DELETE` | `/cart/:id` | Auth | Remove a product from cart (publishes event) |
| `GET` | `/whoami` | — | Service health / identity check |

### Shopping (`/shopping`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/shopping/cart` | Auth | Get current shopping cart |
| `PUT` | `/shopping/cart` | Auth | Add item to cart |
| `DELETE` | `/shopping/cart/:id` | Auth | Remove item from cart |
| `POST` | `/shopping/order` | Auth | Place an order (publishes `CREATE_ORDER`) |
| `GET` | `/shopping/orders` | Auth | List customer orders |
| `GET` | `/shopping/whoami` | — | Service health / identity check |

## Environment Variables

Each service (`customer`, `products`, `shopping`) uses the following environment variables (preconfigured for local Docker in `<service>/.env.dev`):

| Variable | Description | Default (`*.env.dev`) |
| :--- | :--- | :--- |
| `PORT` | HTTP port for the service | `8001` / `8002` / `8003` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://nosql-db/msytt_<service>` |
| `MSG_QUEUE_URL` | RabbitMQ AMQP connection string | `amqp://rabbitmq:5672` |
| `EXCHANGE_NAME` | RabbitMQ exchange name | `ONLINE_STORE` |
| `APP_SECRET` | Secret key used for signing JWTs | `jg_youtube_tutorial` *(change in production)* |
