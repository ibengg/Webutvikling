// src/App.tsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/homepage/HomePage';
import ProfilePage from './pages/profilepage/ProfilePage';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/project2/" element={<HomePage />} />
          <Route path="/project2/user" element={<ProfilePage />} />
          { /* <Route path="/movie/:id" element={<ModalLayout />} /> */}
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;