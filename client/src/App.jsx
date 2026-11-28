import { Link, Route, Routes } from "react-router-dom";
import Header from "./components/Header/Header";
import RequireAuth from "./components/RequireAuth/RequireAuth";
import CartPage from "./pages/CartPage/CartPage";
import CatalogPage from "./pages/CatalogPage/CatalogPage";
import LoginPage from "./pages/LoginPage/LoginPage";
import MyOrdersPage from "./pages/MyOrdersPage/MyOrdersPage";
import ProductDetailPage from "./pages/ProductDetailPage/ProductDetailPage";
import ProductFormPage from "./pages/ProductFormPage/ProductFormPage";

// The screens of the store: catalog, detail, cart, login and my orders. "Mis pedidos" and the catalog
// management need an identity (RequireAuth); the server protects the same resources with IsAuthenticated.
export default function App() {
  return (
    <>
      <Header />
      <main className="container">
        <Routes>
          <Route path="/" element={<CatalogPage />} />
          <Route path="/productos/nuevo" element={<RequireAuth><ProductFormPage /></RequireAuth>} />
          <Route path="/productos/:id/editar" element={<RequireAuth><ProductFormPage /></RequireAuth>} />
          <Route path="/productos/:id" element={<ProductDetailPage />} />
          <Route path="/carrito" element={<CartPage />} />
          <Route path="/ingresar" element={<LoginPage />} />
          <Route path="/mis-pedidos" element={<RequireAuth><MyOrdersPage /></RequireAuth>} />
          <Route
            path="*"
            element={
              <p className="empty">
                Página no encontrada. <Link to="/">Ir al catálogo</Link>
              </p>
            }
          />
        </Routes>
      </main>
    </>
  );
}
