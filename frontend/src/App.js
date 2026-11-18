import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import HomePage from "./Pages/HomePage/HomePage";
import CollectionsPage from "./Pages/Categorie/CategoriePage";
import CategoryItemsPage from "./Pages/CategoryItems/CategoryItemsPage";
import ItemPage from "./Pages/Item/ItemPage";
import Bundle from "./Pages/BundlePage/BundlesPage";
import BundleDetail from "./Pages/Bundle/bundle";
import ScrollToTop from "./ScrollToTop";
import AboutPage from "./Pages/About/AboutPage";
import CartPage from "./Pages/CartPage/CartPage";
import CheckoutPage from "./Pages/CheckoutPage/CheckoutPage";
import MyOrders from "./Pages/MyOrders/MyOrders";
import OrderDetails  from "./Pages/OrderDetails/OrderDetails";
function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <ScrollToTop />

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/ItemsPage" element={<CollectionsPage />} />
          <Route path="/ItemsPage/:categoryId" element={<CategoryItemsPage />} />
          <Route path="/item/:pieceIndex" element={<ItemPage />} />
          <Route path="/Bundles" element={<Bundle />} />
          <Route path="/Bundles/:bundleId" element={<BundleDetail />} />
          <Route path="/AboutGeorgette" element={<AboutPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/my-orders" element={<MyOrders />} />
          <Route path="/my-orders/:id" element={<OrderDetails />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;