import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

function Profile() {
  const [user, setUser] = useState({
    username: localStorage.getItem('userName'),
    email: localStorage.getItem('userEmail')
  });
  
  const navigate = useNavigate();

  const handleLogout = () => {
    // 1. მონაცემების წაშლა
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    
    // 2. ⭐️ სიგნალის გაგზავნა Navbar-ისთვის (ავტომატური განახლება)
    window.dispatchEvent(new Event('authChange'));
    
    toast.success('თქვენ წარმატებით გამოხვედით სისტემიდან');
    navigate('/');
  };

  // დაცვა: თუ მომხმარებელი არ არის შესული, დააბრუნე მთავარზე
  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
    }
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px]">
      <div className="bg-white p-12 rounded-[40px] w-full max-w-md border border-gray-100 shadow-2xl">
        <h2 className="text-3xl font-bold mb-8 text-center">პროფილი</h2>
        
        <div className="flex flex-col items-center mb-8">
          <img 
            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.username)}&background=random&size=128`} 
            alt="Profile" 
            className="w-24 h-24 rounded-full mb-4 border-4 border-gray-50"
          />
          <h3 className="text-xl font-semibold">{user.username}</h3>
          <p className="text-gray-500">{user.email}</p>
        </div>

        <div className="space-y-4">
          <button 
            onClick={handleLogout}
            className="w-full bg-red-50 hover:bg-red-100 text-red-600 font-bold py-4 rounded-2xl transition"
          >
            გამოსვლა
          </button>
        </div>
      </div>
    </div>
  );
}

export default Profile;