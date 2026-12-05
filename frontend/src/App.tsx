import { Routes, Route } from "react-router-dom";
import { Header } from "./components/Header";
import { Snowfall } from "./components/Snowfall";
import { Home } from "./pages/Home";
import { ProductPage } from "./pages/Product";
import { Cart } from "./pages/Cart";
import { Checkout } from "./pages/Checkout";
import { Confirmation } from "./pages/Confirmation";
import { AdminProducts } from "./pages/AdminProducts";
import { AdminOrders } from "./pages/AdminOrders";
import { AdminOverview } from "./pages/AdminOverview";
import { OrderLookup } from "./pages/OrderLookup";

export default function App() {
  return (
    <>
      <Header />
      <Snowfall />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products/:id" element={<ProductPage />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/confirmation/:orderId" element={<Confirmation />} />
          <Route path="/lookup" element={<OrderLookup />} />
          <Route path="/admin" element={<AdminOverview />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/orders" element={<AdminOrders />} />
        </Routes>
      </main>
    </>
  );
}
