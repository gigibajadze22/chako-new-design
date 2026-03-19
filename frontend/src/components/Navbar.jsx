import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ShoppingCart } from 'lucide-react';

function Navbar() {
  const [userName, setUserName] = useState(localStorage.getItem('userName'));
  const [role, setRole] = useState(localStorage.getItem('role')); // ⭐️ დავამატეთ როლის სთეითი
  const [cartCount, setCartCount] = useState(0);

  const updateState = () => {
    const currentUserName = localStorage.getItem('userName');
    const currentRole = localStorage.getItem('role');
    
    setUserName(currentUserName);
    setRole(currentRole); // ⭐️ ვანახლებთ როლს ივენთის დროს

    // კალათას ვითვლით მხოლოდ მაშინ, თუ მომხმარებელი შესულია
    if (currentUserName) {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      setCartCount(cart.reduce((sum, item) => sum + (item.quantity || 1), 0));
    } else {
      setCartCount(0);
    }
  };

  useEffect(() => {
    updateState();
    window.addEventListener('storage', updateState);
    window.addEventListener('authChange', updateState);
    return () => {
      window.removeEventListener('storage', updateState);
      window.removeEventListener('authChange', updateState);
    };
  }, []);

  return (
    <nav className="flex justify-between items-center px-8 py-5 bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-gray-100">
      <Link to="/" className="text-2xl font-black tracking-tighter">ჩაკო</Link>
      
      <div className="hidden md:flex items-center gap-8">
        <Link to="/products" className="text-gray-600 hover:text-blue-600 font-medium transition">პროდუქტები</Link>
        <Link to="/about" className="text-gray-600 hover:text-blue-600 font-medium transition">ჩვენს შესახებ</Link>
        <Link to="/contact" className="text-gray-600 hover:text-blue-600 font-medium transition">კონტაქტი</Link>
        
        {/* ⭐️ შეკვეთები: გამოჩნდება მხოლოდ ავტორიზებულზე */}
        {userName && <Link to="/orders" className="text-gray-600 hover:text-blue-600 font-medium transition">შეკვეთები</Link>}

        {/* ⭐️ ადმინ პანელი: გამოჩნდება მხოლოდ მაშინ, თუ როლი არის 'admin' */}
        {userName && role === 'admin' && (
          <Link to="/admin" className="text-red-600 font-bold hover:text-red-800 transition">ადმინ პანელი</Link>
        )}

        {/* ⭐️ კალათა: გამოჩნდება მხოლოდ მაშინ, თუ მომხმარებელი შესულია (userName არსებობს) */}
        {userName && (
          <Link to="/cart" className="relative text-gray-600 hover:text-blue-600 transition">
            <ShoppingCart size={22} />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-3 bg-blue-600 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold">
                {cartCount}
              </span>
            )}
          </Link>
        )}
      </div>

      <div className="flex items-center gap-4">
        {userName ? (
          <Link to="/profile" className="flex items-center gap-2 bg-gray-100 pl-2 pr-4 py-1.5 rounded-full hover:bg-gray-200 transition">
            <img src={`https://ui-avatars.com/api/?name=${userName}&background=random&size=32`} className="w-7 h-7 rounded-full" alt="profile" />
            <span className="font-semibold text-sm">{userName}</span>
          </Link>
        ) : (
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-gray-600">შესვლა</Link>
            <Link to="/signup" className="text-sm bg-black text-white px-4 py-2 rounded-full hover:bg-gray-800 transition">რეგისტრაცია</Link>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;