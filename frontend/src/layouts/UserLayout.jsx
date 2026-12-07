import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import ConnectionBanner from "../components/ConnectionBanner.jsx";
import AdminPingBanner from "../components/AdminPingBanner.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useOfflineSync } from "../hooks/usePending.js";

export default function UserLayout() {
  const { user } = useAuth();
  useOfflineSync(user?.id); // sends alerts saved while offline as soon as possible
  return (
    <>
      <Navbar variant="user" />
      <main className="container page">
        <ConnectionBanner userId={user?.id} />
        <AdminPingBanner />
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
