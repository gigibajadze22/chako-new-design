import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/forgot-password', { email });
      alert('კოდი გამოგზავნილია თქვენს მეილზე!');
      navigate('/reset-password');
    } catch (err) {
      alert('შეცდომა: ' + (err.response?.data?.message || 'სერვერის შეცდომა'));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-10 rounded-[40px] shadow-sm w-full max-w-sm border border-gray-100">
        {/* უკან დაბრუნების ღილაკი */}
        <button 
          onClick={() => navigate(-1)} 
          className="text-sm text-gray-500 hover:text-blue-600 mb-6 flex items-center transition"
        >
          ← უკან
        </button>

        <form onSubmit={handleSubmit}>
          <h2 className="text-2xl font-semibold mb-6 text-center">პაროლის აღდგენა</h2>
          <input 
            type="email" placeholder="შეიყვანე ელ-ფოსტა" required
            className="w-full bg-gray-100 p-4 rounded-2xl mb-4 outline-none focus:ring-2 focus:ring-blue-500"
            onChange={(e) => setEmail(e.target.value)}
          />
          <button className="w-full bg-blue-600 text-white py-4 rounded-2xl font-medium hover:bg-blue-700 transition">
            კოდის მიღება
          </button>
        </form>
      </div>
    </div>
  );
}
export default ForgotPassword;