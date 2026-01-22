import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import DoctorsList from "./pages/DoctorsList";
import Services from "./pages/Services";
import Contact from "./pages/Contact";
import PatientPortal from "./pages/patient/PatientPortal";
import DoctorPortal from "./pages/doctor/DoctorPortal";
import LabPortal from "./pages/lab/LabPortal";
import AdminPortal from "./pages/admin/AdminPortal";
import ReceptionPortal from "./pages/reception/ReceptionPortal";
import PharmacyPortal from "./pages/pharmacy/PharmacyPortal";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/doctors" element={<DoctorsList />} />
          <Route path="/services" element={<Services />} />
          <Route path="/contact" element={<Contact />} />

          {/* next: portals */}
          <Route path="/patient" element={<PatientPortal />} />
          <Route path="/doctor" element={<DoctorPortal />} />
          <Route path="/lab" element={<LabPortal />} />
          <Route path="/admin" element={<AdminPortal />} />
          <Route path="/reception" element={<ReceptionPortal />} />
          <Route path="/pharmacy" element={<PharmacyPortal />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

function Layout({ children }) {
  const location = useLocation();
  // We can optionally hide Navbar/Footer on specific routes if needed, e.g. /login
  // For now, consistent layout everywhere as requested "entire project".

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pt-16">
        {children}
      </main>
      <Footer />
    </div>
  );
}



