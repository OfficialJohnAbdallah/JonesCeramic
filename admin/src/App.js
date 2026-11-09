import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedPage";
import Login from "./pages/loginPage/Login";
import Items from "./pages/itemPage/Items";
import Logger from "./Logger";
import AdminLayout from "./component/AdminLayout";
import Dashboard from "./pages/dashboardPage/Dashboard";
import CreateItem from "./pages/createItemPage/CreateItem";
import CreateCategory from "./pages/createCategoryPage/CreateCategory";
import CreateBundle from "./pages/createBundlePage/CreateBundle";
import Categories from "./pages/categoriesPage/Categories";
import Bundles from "./pages/bundlesPage/Bundles";
import SoftDeletedItems from "./pages/softDeletedPage/SoftDeletedItems";

function App() {
  return (
    <div className="admin-app">
      <BrowserRouter>
        <Routes>
          {/* Public pages */}
          <Route element={<Logger />}>
            <Route path="/" element={<Login />} />
          </Route>

          {/* Protected app shell (sidebar layout) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/" element={<Navigate to="/items" replace />} />
              <Route path="/items" element={<Items />} />
              <Route path="/items/create" element={<CreateItem />} />
              <Route path="/items/soft-deleted" element={<SoftDeletedItems />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/categories/create" element={<CreateCategory />} />
              <Route path="/bundles/create" element={<CreateBundle />} />
              <Route path="/bundles" element={<Bundles />} />
              <Route path="/dashboard" element={<Dashboard />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;

