import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "./assets/vite.svg";
import heroImg from "./assets/hero.png";
import "./App.css";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Listings from "./pages/Listings";
import ListingDetails from "./pages/ListingDetails";
import Profile from "./pages/Profile";
import Favorites from "./pages/Favorites";
import Chat from "./pages/Chat";
import Messages from "./pages/Messages";
import AddListing from "./pages/AddListing";
import Layout from "./components/Layout";
import AdminPage from "./pages/AdminPage";
import ManageCategories from "./pages/Admin/ManageCategories";
import ManageCommission from "./pages/Admin/ManageCommission";
import ManageVerifications from "./pages/Admin/ManageVerifications";
import PaymentResult from "./pages/PaymentResult";
import PaymentReturn from "./pages/PaymentReturn";
import RequireAuth from "./components/RequireAuth";
import GuestRoute from "./components/GuestRoute";
import Policies from "./pages/Policies";

const protectedElement = (element) => <RequireAuth>{element}</RequireAuth>;

function App() {
  return (
    <BrowserRouter>
      <Layout>
        {" "}
        {/* <--- Wrap routes here */}
        <Routes>
          <Route
            path="/login"
            element={
              <GuestRoute>
                <Login />
              </GuestRoute>
            }
          />
          <Route path="/register" element={<Register />} />
          <Route path="/terms" element={<Policies page="terms" />} />
          <Route path="/privacy" element={<Policies page="privacy" />} />
          <Route path="/" element={<Listings />} />
          <Route path="/listings" element={<Listings />} />
          <Route
            path="/add-listing"
            element={protectedElement(<AddListing />)}
          />
          <Route path="/listing/:id" element={<ListingDetails />} />
          <Route path="/profile" element={protectedElement(<Profile />)} />
          <Route
            path="/payment/return"
            element={protectedElement(<PaymentReturn />)}
          />
          <Route
            path="/payment/:listingId"
            element={protectedElement(<PaymentResult />)}
          />
          <Route path="/favorites" element={protectedElement(<Favorites />)} />
          <Route path="/messages" element={protectedElement(<Messages />)} />
          <Route path="/chat" element={protectedElement(<Chat />)} />
          <Route path="/admin" element={protectedElement(<AdminPage />)} />
          <Route
            path="/categories"
            element={protectedElement(<ManageCategories />)}
          />
          <Route
            path="/admin/verifications"
            element={protectedElement(<ManageVerifications />)}
          />
          <Route
            path="/admin/commission"
            element={protectedElement(<ManageCommission />)}
          />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
