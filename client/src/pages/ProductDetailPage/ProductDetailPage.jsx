import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import productService from "../../services/productService";
import { getErrorMessage } from "../../utils/getErrorMessage";

const money = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" });

export default function ProductDetailPage() {
  const { id } = useParams();
  const { add, lines } = useCart();
  const [state, setState] = useState({ status: "loading", product: null, error: null });
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading", product: null, error: null });
    productService
      .get(id, { signal: controller.signal })
      .then((product) => setState({ status: "ready", product, error: null }))
      .catch((error) => {
        if (!controller.signal.aborted) setState({ status: "error", product: null, error: getErrorMessage(error) });
      });
    return () => controller.abort();
  }, [id]);

  if (state.status === "loading") {
    return (
      <div className="card">
        <div className="spinner" role="status" aria-label="Cargando" />
      </div>
    );
  }
  if (state.status === "error") {
    return (
      <div className="error-box" role="alert">
        {state.error} <Link to="/">Volver al catálogo</Link>
      </div>
    );
  }

  const product = state.product;
  const inCart = lines.find((l) => l.product.id === product.id)?.quantity ?? 0;
  const available = Math.max(0, product.stock - inCart);

  function handleAdd() {
    add(product, quantity);
    setQuantity(1);
    setAdded(true);
  }

  return (
    <div className="card detail">
      {product.image ? <img src={product.image} alt={product.name} /> : <div className="product-card-noimage">Sin imagen</div>}
      <div className="detail-body">
        <span className="badge" title={product.category.description}>
          {product.category.name}
        </span>
        <h1>{product.name}</h1>
        <p>{product.description}</p>
        <p className="price">{money.format(Number(product.price))}</p>
        <p className={product.stock > 0 ? "stock" : "stock stock-out"}>
          {product.stock > 0 ? `${product.stock} en stock` : "Agotado"}
          {inCart > 0 && ` · ${inCart} en tu carrito`}
        </p>
        {available > 0 ? (
          <div className="detail-actions">
            <label htmlFor="quantity">Cantidad</label>
            <input
              id="quantity"
              type="number"
              min="1"
              max={available}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Math.min(Number(e.target.value) || 1, available)))}
            />
            <button type="button" className="btn btn-primary" onClick={handleAdd}>
              Agregar al carrito
            </button>
          </div>
        ) : (
          <p className="muted">{product.stock > 0 ? "Ya tienes en el carrito todas las unidades disponibles." : "No hay unidades disponibles."}</p>
        )}
        {added && (
          <p role="status" className="ok-text">
            Agregado. <Link to="/carrito">Ver el carrito</Link>
          </p>
        )}
      </div>
    </div>
  );
}
