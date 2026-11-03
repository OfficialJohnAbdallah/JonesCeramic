import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function AdminLayout() {
  return (
    <>
      <Sidebar />
      <main className="admin-app__main">
        <div className="admin-app__body">
          <Outlet />
        </div>
      </main>
    </>
  );
}
