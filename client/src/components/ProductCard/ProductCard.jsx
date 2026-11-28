import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

const money = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" });

// One product of the catalog: image, name, category (it comes nested from the API), price and stock.
export default function ProductCard({ product, onDelete, deleting }) {
  const { user } = useAuth();
  const { add, lines } = useCart();
  const inCart = lines.find((l) => l.product.id === product.id)?.quantity ?? 0;
  const canAdd = product.stock - inCart > 0;

  return (
    <article className="product-card">
      {product.image ? (
        <img src={product.image} alt={product.name} />
      ) : (
        <div className="product-card-noimage">Sin imagen</div>
      )}
      <div className="product-card-body">
        <span className="badge" title={product.category.description}>
          {product.category.name}
        </span>
        <h3>
          <Link to={`/productos/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="muted">{product.description}</p>
        <p className="price">{money.format(Number(product.price))}</p>
        <p className={product.stock > 0 ? "stock" : "stock stock-out"}>
          {product.stock > 0 ? `${product.stock} en stock` : "Agotado"}
        </p>
        <div className="product-card-actions">
          <button type="button" className="btn btn-primary" disabled={!canAdd} onClick={() => add(product, 1)}>
            {canAdd ? "Agregar al carrito" : product.stock > 0 ? "Todo en el carrito" : "Agotado"}
          </button>
        </div>
        {user?.is_staff && (
          <div className="product-card-actions">
            <Link className="btn btn-secondary" to={`/productos/${product.id}/editar`}>
              Editar
            </Link>
            <button type="button" className="btn btn-danger" disabled={deleting} onClick={() => onDelete(product)}>
              {deleting ? "Eliminando…" : "Eliminar"}
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
