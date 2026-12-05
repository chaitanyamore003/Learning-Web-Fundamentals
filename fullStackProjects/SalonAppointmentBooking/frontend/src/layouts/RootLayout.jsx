import { Outlet } from "react-router-dom";
import TopNav from "../components/layout/TopNav";
import Footer from "../components/layout/Footer";

export default function RootLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <TopNav />

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}
