import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// კომპონენტები
import Navbar from './components/Navbar';

// გვერდები
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Profile from './pages/Profile';
import Products from './pages/Products';
import ProductDetails from './pages/ProductDetails'; // ⭐️ დამატებულია
import About from './pages/About';
import Contact from './pages/Contact';
import Orders from './pages/Orders';
import Admin from './pages/Admin';
import Cart from './pages/Cart';

// დაცვის ლოგიკა
const ProtectedRoute = ({ children }) => {
  return localStorage.getItem('token') ? children : <Navigate to="/login" />;
};

const AdminRoute = ({ children }) => {
  const role = localStorage.getItem('role'); 
  return role === 'admin' ? children : <Navigate to="/" />;
};

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <Navbar />
      
      {/* მთავარი კონტეინერი Navbar-ის დასაფარად */}
      <main className="pt-20"> 
        <Routes>
          {/* საჯარო მარშრუტები */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} /> {/* ⭐️ ეს გჭირდებოდა */}
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          
          {/* დაცული მარშრუტები */}
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />
          
          {/* ადმინის მარშრუტი */}
          <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
        </Routes>
      </main>
    </Router>
  );
}

export default App;