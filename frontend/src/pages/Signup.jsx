import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axiosConfig';

function Signup() {
  const [formData, setFormData] = useState({ username: '', email: '', password: '', role: 'user' });
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/signup', formData);
      toast.success('რეგისტრაცია წარმატებით დასრულდა!');
      navigate('/login');
    } catch (err) {
      toast.error('რეგისტრაცია ვერ მოხერხდა');
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-6 bg-white">
      {/* გაძლიერებული ნისლის ეფექტები */}
      <div className="absolute top-0 -left-20 w-[500px] h-[500px] bg-blue-300 rounded-full mix-blend-multiply filter blur-[128px] opacity-40 animate-blob" />
      <div className="absolute top-0 -right-20 w-[500px] h-[500px] bg-purple-300 rounded-full mix-blend-multiply filter blur-[128px] opacity-40 animate-blob animation-delay-2000" />

      <div className="relative z-10 p-12 rounded-[40px] w-full max-w-md bg-white border border-gray-100 shadow-2xl">
        <Link to="/" className="flex items-center gap-2 text-sm text-gray-400 hover:text-black mb-8 transition">← მთავარი</Link>
        <div className="text-center mb-10">
          <h2 className="text-4xl font-bold text-gray-900">რეგისტრაცია</h2>
        </div>
        <form onSubmit={handleSignup} className="space-y-6">
          <input type="text" placeholder="მომხმარებლის სახელი" required className="w-full bg-gray-50 border border-gray-100 p-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition" onChange={(e) => setFormData({...formData, username: e.target.value})} />
          <input type="email" placeholder="ელ-ფოსტა" required className="w-full bg-gray-50 border border-gray-100 p-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition" onChange={(e) => setFormData({...formData, email: e.target.value})} />
          <input type="password" placeholder="პაროლი" required className="w-full bg-gray-50 border border-gray-100 p-5 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition" onChange={(e) => setFormData({...formData, password: e.target.value})} />
          <button className="w-full bg-blue-600 text-white py-5 rounded-2xl font-semibold hover:bg-blue-700 transition shadow-lg shadow-blue-200">რეგისტრაცია</button>
        </form>
        <p className="mt-8 text-center text-sm text-gray-600">უკვე გაქვს ანგარიში? <Link to="/login" className="text-blue-600 font-bold hover:underline">შესვლა</Link></p>
      </div>

      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob { animation: blob 7s infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
      `}</style>
    </div>
  );
}
export default Signup;