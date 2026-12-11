
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";

import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Customer from "./pages/Customer";
import Staff from "./pages/Staff";
import Services from "./pages/Services";
import ServiceTypes from "./pages/ServiceTypes";
import LaundryOrders from "./pages/LaundryOrders";
import Payments from "./pages/Payments";

function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/customer" element={<Customer />} />
            <Route path="/services" element={<Services />} />
            <Route path="/staff" element={<Staff />} />
            <Route path="/service-types" element={<ServiceTypes />} />
            <Route path="/laundry-orders" element={<LaundryOrders />} />
            <Route path="/payments" element={<Payments />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
