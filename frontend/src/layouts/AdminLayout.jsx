import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";

export default function AdminLayout() {
  return (<><Navbar variant="admin" /><main className="admin-main"><Outlet /></main></>);
}
