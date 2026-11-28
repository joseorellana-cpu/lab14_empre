import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import CategoryFilter from "../../components/CategoryFilter/CategoryFilter";
import ProductCard from "../../components/ProductCard/ProductCard";
import categoryService from "../../services/categoryService";
import productService from "../../services/productService";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../utils/getErrorMessage";

// The catalog. It loads through the services inside effects (never axios), shows the three states of the request
// and filters by category with the categories that the API returns. The chosen category lives in the address
// (?categoria=<id>), so it survives a reload and can be shared.
export default function CatalogPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("categoria") ?? "";

  const [categories, setCategories] = useState([]);
  const [state, setState] = useState({ status: "loading", products: [], error: null });
  const [attempt, setAttempt] = useState(0);
  const [deletingId, setDeletingId] = useState(null);
  const [actionError, setActionError] = useState(null);

  // The categories of the filter, once.
  useEffect(() => {
    const controller = new AbortController();
    categoryService
      .list({ signal: controller.signal })
      .then(setCategories)
      .catch(() => {}); // without categories the filter only shows "Todas"; the list says if the API is down
    return () => controller.abort();
  }, []);

  // The products of the chosen category. A new category or a retry aborts the previous request.
  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading", products: [], error: null });
    productService
      .list({ category, signal: controller.signal })
      .then((products) => setState({ status: "ready", products, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return;
        setState({ status: "error", products: [], error: getErrorMessage(error) });
      });
    return () => controller.abort();
  }, [category, attempt]);

  function chooseCategory(id) {
    setSearchParams(id ? { categoria: id } : {});
  }

  async function handleDelete(product) {
    if (!window.confirm(`¿Eliminar «${product.name}»?`)) return;
    setDeletingId(product.id);
    setActionError(null);
    try {
      await productService.remove(product.id);
      // The server confirmed: the card disappears without reloading the page.
      setState((current) => ({ ...current, products: current.products.filter((p) => p.id !== product.id) }));
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setDeletingId(null);
    }
  }

  const chosen = categories.find((c) => String(c.id) === category);

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Catálogo</h1>
          <p className="muted">{chosen ? chosen.description : "Todos los productos de la tienda."}</p>
        </div>
        {user?.is_staff && (
          <Link className="btn btn-primary" to="/productos/nuevo">
            + Nuevo producto
          </Link>
        )}
      </div>

      <CategoryFilter categories={categories} value={category} onChange={chooseCategory} />

      {actionError && (
        <div className="error-box" role="alert">
          {actionError}
        </div>
      )}

      {state.status === "loading" && (
        <div className="product-grid" role="status" aria-label="Cargando productos">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="product-card" aria-hidden="true">
              <div className="skeleton" style={{ height: 160, borderRadius: 0 }} />
              <div className="product-card-body">
                <div className="skeleton" style={{ width: "40%", marginBottom: 8 }} />
                <div className="skeleton" style={{ width: "80%", marginBottom: 8 }} />
                <div className="skeleton" style={{ width: "30%" }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {state.status === "error" && (
        <div className="error-box" role="alert">
          <p>{state.error}</p>
          <button type="button" className="btn btn-secondary" onClick={() => setAttempt((n) => n + 1)}>
            Reintentar
          </button>
        </div>
      )}

      {state.status === "ready" && state.products.length === 0 && (
        <div className="empty">No hay productos en esta categoría.</div>
      )}

      {state.status === "ready" && state.products.length > 0 && (
        <div className="product-grid">
          {state.products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onDelete={handleDelete}
              deleting={deletingId === product.id}
            />
          ))}
        </div>
      )}
    </section>
  );
}
