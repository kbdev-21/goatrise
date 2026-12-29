import { Hono } from "hono";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { requiredRolesMiddleware } from "../middlewares/required-roles.middleware.js";
import type { ContextVariables } from "../../core/types.js";
import { db } from "../../db/db.js";
import { calculateOrder } from "../../domain/orders/order-calculation.service.js";
import { sendOrderPlacedEmail } from "../../domain/orders/order-email.service.js";
import { calculateOrderUpdate, createOrder, findOrders, findOrdersByUserEmail, getOrderById, placeOrder, updateOrder } from "../../domain/orders/orders.service.js";
import { zValidator } from "@hono/zod-validator";
import { CalculateOrderRequestSchema, CreateOrderRequestSchema, FindMyOrdersQuerySchema, FindOrdersQuerySchema, PlaceOrderRequestSchema, UpdateOrderRequestSchema } from "../../domain/orders/validators.js";

export const ordersRouter = new Hono<{ Variables: ContextVariables }>();

ordersRouter.get("/api/orders",
  authMiddleware,
  requiredRolesMiddleware(["ADMIN", "STAFF"]),
  zValidator("query", FindOrdersQuerySchema),
  async (c) => {
    const query = c.req.valid("query");
    const orders = await findOrders(db, query);
    return c.json(orders);
  }
);

// khai báo TRƯỚC /api/orders/:id để "me" không bị match thành :id
ordersRouter.get("/api/orders/me",
  authMiddleware,
  zValidator("query", FindMyOrdersQuerySchema),
  async (c) => {
    const currentUser = c.get("currentUser");
    const query = c.req.valid("query");
    const orders = await findOrdersByUserEmail(db, currentUser.email, query);
    return c.json(orders);
  }
);

ordersRouter.get("/api/orders/:id",
  authMiddleware,
  requiredRolesMiddleware(["ADMIN", "STAFF"]),
  async (c) => {
    const orderId = c.req.param("id");
    const order = await getOrderById(db, orderId);
    return c.json(order);
  }
);

ordersRouter.post("/api/orders/calculate",
  zValidator("json", CalculateOrderRequestSchema),
  async (c) => {
    const req = c.req.valid("json");
    const calculateResult = await calculateOrder(db, req);
    return c.json(calculateResult);
  }
);

// preview khối tiền khi sửa đơn có sẵn: admin-only (khác /calculate public của storefront)
ordersRouter.post("/api/orders/:id/calculate",
  authMiddleware,
  requiredRolesMiddleware(["ADMIN", "STAFF"]),
  zValidator("json", CalculateOrderRequestSchema),
  async (c) => {
    const orderId = c.req.param("id");
    const req = c.req.valid("json");
    const calculateResult = await calculateOrderUpdate(db, orderId, req);
    return c.json(calculateResult);
  }
);

ordersRouter.post("/api/orders/place",
  zValidator("json", PlaceOrderRequestSchema),
  async (c) => {
    const placeReq = c.req.valid("json");

    const newOrder = await placeOrder(db, placeReq);
    void sendOrderPlacedEmail(newOrder).catch((error: unknown) => {
      const code = error instanceof Error && "code" in error ? error.code : undefined;
      console.error("Failed to send order placement email", { orderId: newOrder.id, code });
    });

    return c.json(newOrder, 201);
  }
);

ordersRouter.post("/api/orders",
  authMiddleware,
  requiredRolesMiddleware(["ADMIN", "STAFF"]),
  zValidator("json", CreateOrderRequestSchema),
  async (c) => {
    const currentUser = c.get("currentUser");
    const createReq = c.req.valid("json");

    const newOrder = await createOrder(db, currentUser.id, createReq);

    return c.json(newOrder, 201);
  }
);

ordersRouter.patch("/api/orders/:id",
  authMiddleware,
  requiredRolesMiddleware(["ADMIN", "STAFF"]),
  zValidator("json", UpdateOrderRequestSchema),
  async (c) => {
    const currentUser = c.get("currentUser");
    const orderId = c.req.param("id");
    const updateReq = c.req.valid("json");

    const updatedOrder = await updateOrder(db, currentUser.id, orderId, updateReq);

    return c.json(updatedOrder);
  }
);
