// src/App.tsx
import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/homePage/HomePage";
import ProfilePage from "./pages/profilePage/ProfilePage";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginForm from "./forms/LoginForm";
import RegisterForm from "./forms/RegisterForm";
import FindUsers from "./pages/findUsers/FindUsers";
import UserProfile from "./pages/userProfile/UserProfile";

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="login" element={<LoginForm />} />
          <Route path="register" element={<RegisterForm />} />
          <Route element={<ProtectedRoute />}>
            <Route path="user" element={<ProfilePage />} />
            <Route path="users" element={<FindUsers />} />
            <Route path="users/:userId" element={<UserProfile />} />
          </Route>
        </Route>
      </Routes>
    </>
  );
}

export default App;
