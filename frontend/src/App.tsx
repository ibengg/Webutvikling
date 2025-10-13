// src/App.tsx
import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/homepage/HomePage";
import ProfilePage from "./pages/profilepage/ProfilePage";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginForm from "./forms/LoginForm";
import RegisterForm from "./forms/RegisterForm";
import { AuthProvider } from "./context/AuthProvider";

function App() {
  return (
    <AuthProvider>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="login" element={<LoginForm />} />
            <Route path="register" element={<RegisterForm />} />
            <Route element={<ProtectedRoute />}>
              <Route path="user" element={<ProfilePage />} />
            </Route>
          </Route>
        </Routes>
    </AuthProvider>
  );
}

export default App;
