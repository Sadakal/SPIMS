import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Layout } from "./components/Layouts/Layout";
import { AdminDashboard } from "./components/Pages/AdminDashboard";
import { Home } from "./components/Pages/Home";
import { About } from "./components/Pages/About";
import { Contact } from "./components/Pages/Contact";
import { Dashboard } from "./components/Pages/Dashboard";
import { Parts } from "./components/Pages/Parts";
import { Login } from "./components/Pages/Login";
import { Register } from "./components/Pages/Registration";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Login page - no navbar/footer */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Admin dashboard - standalone (no public layout) */}
        <Route path="/admin" element={<AdminDashboard />} />

        {/* All other pages wrapped inside Layout */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="parts" element={<Parts />} />
        </Route>
      </Routes>
      
      {/* Toast notifications */}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </BrowserRouter>
  );
}

export default App;
