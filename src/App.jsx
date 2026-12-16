import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import BottomTabBar from "./components/BottomTabBar";
import MobileFooter from "./components/MobileFooter";
import DesktopFooter from "./components/DesktopFooter";
import DesktopHeader from "./components/DesktopHeader";
import AdminApp from "./admin/AdminApp";
import About from "./pages/About";
import Auth from "./pages/Auth";
import Contact from "./pages/Contact";
import Help from "./pages/Help";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Destination from "./pages/Destination";
import News from "./pages/News";
import Studio from "./pages/Studio";
import { useApp } from "./store/AppContext";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import Travelers from "./pages/Travelers";
import Tours from "./pages/Tours";
import Wishlist from "./pages/Wishlist";

/** `admin.wandoratour.uz` serves the admin panel, the root domain the public site. */
const isAdminHost =
  typeof window !== "undefined" && window.location.hostname.startsWith("admin.");

function ScrollManager() {
  const location = useLocation();
  const { pathname, hash, key } = location;

  useEffect(() => {
    if (hash) {
      let cancelled = false;
      const scrollToHash = () => {
        if (cancelled) return;
        document.getElementById(hash.slice(1))?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      };
      // Sections move while lazy images above them load, so settle twice.
      const first = window.setTimeout(scrollToHash, 80);
      const second = window.setTimeout(scrollToHash, 650);
      return () => {
        cancelled = true;
        window.clearTimeout(first);
        window.clearTimeout(second);
      };
    }
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    return undefined;
  }, [pathname, hash, key]);

  return null;
}

export default function App() {
  const { pathname } = useLocation();
  const { admin } = useApp();
  const isDetail = pathname.startsWith("/destinations/");
  const isAuth = pathname === "/kirish";
  const isAdmin = isAdminHost || pathname === "/admin" || pathname.startsWith("/admin/");
  // Kontent studiyasi — faqat admin uchun; mehmonni kirish ekraniga yuboramiz.
  const isStudio = pathname === "/studio" || pathname.startsWith("/studio/");

  if (isAdmin) return <AdminApp />;
  if (isStudio && !admin) {
    if (typeof window !== "undefined") window.location.replace("/admin");
    return null;
  }

  return (
    <div className="min-h-screen bg-shell lg:bg-paper">
      <ScrollManager />
      {!isAuth && <DesktopHeader />}

      {/* Mobil footer bor sahifalarda ortiqcha pastki bo‘shliq kerak emas */}
      <main className={isDetail || isAuth ? "" : "lg:pb-0"}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tours" element={<Tours />} />
          <Route path="/news" element={<News />} />
          <Route path="/travelers" element={<Travelers />} />
          <Route path="/about" element={<About />} />
          <Route path="/yordam" element={<Help />} />
          <Route path="/boglanish" element={<Contact />} />
          <Route path="/maxfiylik" element={<Privacy />} />
          <Route path="/shartlar" element={<Terms />} />
          <Route path="/studio" element={<Studio />} />
          <Route path="/kirish" element={<Auth />} />
          <Route path="/destinations/:slug" element={<Destination />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>

      {/* Mobil footer — tab bar ustida, faqat oddiy sahifalarda */}
      {!isDetail && !isAuth && <MobileFooter />}

      {!isAuth && <DesktopFooter />}
      {!isDetail && !isAuth && <BottomTabBar />}
    </div>
  );
}
