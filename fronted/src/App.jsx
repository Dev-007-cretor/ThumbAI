import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Generate from "./pages/Generate";
import Credits  from './pages/Credits';
import EmailLogin from "./pages/EmailLogin";
import ResetPassword from "./pages/RestPassword";
import VoiceSetting from './pages/VoiceSetting';
import About from './pages/About';
export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");

  useEffect(() => {
  if (theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
  localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar theme={theme} toggleTheme={toggleTheme} />
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/generate" element={<ProtectedRoute><Generate /></ProtectedRoute>} />
          <Route path="/credits" element = {<ProtectedRoute><Credits/></ProtectedRoute>}/>
          <Route path="/email-login" element = {<EmailLogin/>}/>
          <Route path= "/reset-password" element={<ResetPassword/>}/>
          <Route path = "/voice-setting" element = {<VoiceSetting/>}/>
          <Route path = "/about" element = {<About/>}/>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
