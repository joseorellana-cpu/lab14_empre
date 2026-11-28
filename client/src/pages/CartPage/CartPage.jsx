import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import orderService from "../../services/orderService";
import { getErrorMessage } from "../../utils/getErrorMessage";

const money = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" });

export default function CartPage() {
  const { lines, provisionalTotal, setQuantity, remove, clear } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function handleConfirm() {
    if (!isAuthenticated) {
      navigate("/ingresar?next=/carrito");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const order = await orderService.create(lines);
      clear();
      navigate("/mis-pedidos", { state: { created: order } });
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(detail ? [].concat(detail).join(" ") : getErrorMessage(err));
      setSubmitting(false);
    }
  }

  if (lines.length === 0) {
    return (
      <div className="card">
        <h1>Carrito</h1>
        <p className="empty">
          Tu carrito está vacío. <Link to="/">Ir al catálogo</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <h1>Carrito</h1>
      {error && (
        <div className="error-box" role="alert">
          <strong>El servidor no aceptó el pedido.</strong> {error}
        </div>
      )}
      <table className="cart-table">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Precio</th>
            <th>Cantidad</th>
            <th>Subtotal</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {lines.map(({ product, quantity }) => (
            <tr key={product.id}>
              <td>
                <Link to={`/productos/${product.id}`}>{product.name}</Link>
              </td>
              <td>{money.format(Number(product.price))}</td>
              <td>
                <input
                  type="number"
                  min="1"
                  max={product.stock}
                  aria-label={`Cantidad de ${product.name}`}
                  value={quantity}
                  onChange={(e) => setQuantity(product.id, Number(e.target.value) || 1)}
                  disabled={submitting}
                />
              </td>
              <td>{money.format(Number(product.price) * quantity)}</td>
              <td>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => remove(product.id)} disabled={submitting}>
                  Quitar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="cart-summary">
        <p className="cart-total">
          Total provisional: <strong>{money.format(provisionalTotal)}</strong>
        </p>
        <p className="muted">
          Este total es provisional: lo confirma el servidor al crear el pedido, con los precios y las existencias de ese momento.
        </p>
        <button type="button" className="btn btn-primary" onClick={handleConfirm} disabled={submitting}>
          {submitting ? "Creando el pedido…" : isAuthenticated ? "Confirmar pedido" : "Ingresar para confirmar"}
        </button>
      </div>
    </div>
  );
}
