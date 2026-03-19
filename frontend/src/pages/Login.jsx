import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axiosConfig';

function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', formData);
      
      // მონაცემების შენახვა
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userName', res.data.username);
      localStorage.setItem('role', res.data.role); // ⭐️ ეს არის მთავარი
      
      // Navbar-ის განახლება
      window.dispatchEvent(new Event('authChange'));
      
      toast.success(`მოგესალმებით, ${res.data.username}!`);
      navigate('/');
    } catch (err) {
      toast.error('შესვლა ვერ მოხერხდა');
    }
  };

  return (
    // აქ დარჩება შენი დიზაინი უცვლელი
    <div className="min-h-screen flex items-center justify-center p-6 bg-white">
      <form onSubmit={handleLogin} className="w-full max-w-md bg-white border border-gray-100 shadow-2xl p-12 rounded-[40px]">
        <h2 className="text-4xl font-bold mb-10 text-center text-gray-900">შესვლა</h2>
        <input type="email" placeholder="ელ-ფოსტა" required className="w-full bg-gray-50 border p-5 rounded-2xl mb-4" onChange={(e) => setFormData({...formData, email: e.target.value})} />
        <input type="password" placeholder="პაროლი" required className="w-full bg-gray-50 border p-5 rounded-2xl mb-6" onChange={(e) => setFormData({...formData, password: e.target.value})} />
        <button className="w-full bg-blue-600 text-white py-5 rounded-2xl font-semibold">შესვლა</button>
      </form>
    </div>
  );
}
export default Login;