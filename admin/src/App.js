import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedPage";
import Login from "./pages/loginPage/Login";
import Items from "./pages/itemPage/Items";
import EditItem from "./pages/itemPage/EditItem";
import Logger from "./Logger";
import AdminLayout from "./component/AdminLayout";
import Dashboard from "./pages/dashboardPage/Dashboard";
import CreateItem from "./pages/createItemPage/CreateItem";
import EditCategory from "./pages/categoriesPage/EditCategory";
import CreateCategory from "./pages/createCategoryPage/CreateCategory";
import EditBundle from "./pages/bundlesPage/EditBundle";
import CreateBundle from "./pages/createBundlePage/CreateBundle";
import Categories from "./pages/categoriesPage/Categories";
import Bundles from "./pages/bundlesPage/Bundles";
import SoftDeletedItems from "./pages/softDeletedPage/SoftDeletedItems";
import Orders from "./pages/ordersPage/Orders";
import OrderDetails from "./pages/ordersPage/OrderDetails";
import "./BrandOverrides.css";
import "./Responsive.css";
import { ConfirmationProvider } from "./components/ConfirmationProvider";

function App() {
  return (
    <div className="admin-app">
      <ConfirmationProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Logger />}>
            <Route path="/" element={<Login />} />
          </Route>

          <Route element = {<ProtectedRoute/>}>
            <Route element={<AdminLayout />}>
              <Route path="/" element={<Navigate to="/items" replace />} />
              <Route path="/items" element={<Items />} />
              <Route path="/items/create" element={<CreateItem />} />
              <Route path="/items/edit/:id" element={<EditItem />} />
              <Route path="/items/soft-deleted" element={<SoftDeletedItems />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/categories/create" element={<CreateCategory />} />
              <Route path="/categories/edit/:id" element={<EditCategory />} />
              <Route path="/bundles" element={<Bundles />} />
              <Route path="/bundles/create" element={<CreateBundle />} />
              <Route path="/bundles/edit/:id" element={<EditBundle />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/orders/:id" element={<OrderDetails />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
      </ConfirmationProvider>
    </div>
  );
}

export default App;


