import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import orderService from "../../services/orderService";
import { getErrorMessage } from "../../utils/getErrorMessage";

const money = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" });
const dateFormat = new Intl.DateTimeFormat("es-PE", { dateStyle: "medium", timeStyle: "short" });

export default function MyOrdersPage() {
  const location = useLocation();
  const created = location.state?.created;
  const [state, setState] = useState({ status: "loading", orders: [], error: null });

  useEffect(() => {
    const controller = new AbortController();
    orderService
      .listMine({ signal: controller.signal })
      .then((orders) => setState({ status: "ready", orders, error: null }))
      .catch((error) => {
        if (!controller.signal.aborted) setState({ status: "error", orders: [], error: getErrorMessage(error) });
      });
    return () => controller.abort();
  }, []);

  return (
    <section>
      <h1>Mis pedidos</h1>
      {created && (
        <div className="ok-box" role="status">
          Pedido #{created.id} creado. Total confirmado por el servidor: {money.format(Number(created.total))} · {created.status_display}.
        </div>
      )}
      {state.status === "loading" && <div className="spinner" role="status" aria-label="Cargando pedidos" />}
      {state.status === "error" && (
        <div className="error-box" role="alert">
          {state.error}
        </div>
      )}
      {state.status === "ready" && state.orders.length === 0 && <p className="empty">Todavía no tienes pedidos.</p>}
      {state.status === "ready" &&
        state.orders.map((order) => (
          <article key={order.id} className="card order">
            <header className="order-header">
              <strong>Pedido #{order.id}</strong>
              <span className="muted">{dateFormat.format(new Date(order.created_at))}</span>
              <span className="badge">{order.status_display}</span>
              <strong>{money.format(Number(order.total))}</strong>
            </header>
            <ul>
              {order.items.map((item) => (
                <li key={item.id}>
                  {item.quantity} × {item.product.name} — {money.format(Number(item.unit_price))} c/u
                </li>
              ))}
            </ul>
          </article>
        ))}
    </section>
  );
}
