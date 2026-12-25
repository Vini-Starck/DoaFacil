import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Footer from "./components/Footer";
import Header from "./components/Header";
import PrivateRoute from "./components/PrivateRoute";
import Toaster from "./components/Toaster";
import { Loading } from "./components/ui";
import Home from "./pages/Home";

// Cada tela é baixada só quando a pessoa a abre.
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Terms = lazy(() => import("./pages/Terms"));
const HowTo = lazy(() => import("./pages/HowTo"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Donations = lazy(() => import("./pages/Donations"));
const AddDonation = lazy(() => import("./pages/AddDonation"));
const EditDonation = lazy(() => import("./pages/EditDonation"));
const MyDonations = lazy(() => import("./pages/MyDonations"));
const MapPage = lazy(() => import("./pages/MapPage"));
const Chat = lazy(() => import("./pages/Chat"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Profile = lazy(() => import("./pages/Profile"));
const Plans = lazy(() => import("./pages/Plans"));
const Support = lazy(() => import("./pages/Support"));

export default function App() {
  const { pathname } = useLocation();
  const fullScreen = /^\/(chat|map)/.test(pathname);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Header />
      <main>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/como-usar" element={<HowTo />} />
            <Route element={<PrivateRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/donations" element={<Donations />} />
              <Route path="/add-donation" element={<AddDonation />} />
              <Route path="/edit-donation/:id" element={<EditDonation />} />
              <Route path="/my-donations" element={<MyDonations />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/chat/:chatId?" element={<Chat />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/profile/:uid" element={<Profile />} />
              <Route path="/plans" element={<Plans />} />
              <Route path="/support" element={<Support />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      {!fullScreen && <Footer />}
      <Toaster />
    </>
  );
}
