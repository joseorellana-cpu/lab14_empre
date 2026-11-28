// Orders of the identified user. The client sends only product ids and quantities: prices, total and stock
// are decided by the server.
import apiClient from "./apiClient";

const orderService = {
  /** GET /orders/ -> my orders (the server filters by the token's user) */
  listMine: ({ signal } = {}) => apiClient.get("/orders/", { signal }).then((r) => r.data),
  /** POST /orders/ {items:[{product_id, quantity}]} -> the created order with the total computed by the server */
  create: (lines) =>
    apiClient
      .post("/orders/", { items: lines.map((line) => ({ product_id: line.product.id, quantity: line.quantity })) })
      .then((r) => r.data),
};

export default orderService;
