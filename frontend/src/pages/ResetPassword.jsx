import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';

function ResetPassword() {
  const [data, setData] = useState({ email: '', otpCode: '', newPassword: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/reset-password', data);
      alert('პაროლი წარმატებით შეიცვლა!');
      navigate('/login');
    } catch (err) {
      alert('შეცდომა: ' + (err.response?.data?.message || 'ვერ მოხერხდა პაროლის შეცვლა'));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-10 rounded-[40px] shadow-sm w-full max-w-sm border border-gray-100">
        
        {/* უკან დაბრუნების ღილაკი */}
        <button 
          onClick={() => navigate('/forgot-password')} 
          className="text-sm text-gray-500 hover:text-blue-600 mb-6 flex items-center transition"
        >
          ← უკან
        </button>

        <form onSubmit={handleSubmit} className="space-y-4">
          <h2 className="text-2xl font-semibold mb-6 text-center">ახალი პაროლი</h2>
          <input 
            type="email" placeholder="Email" 
            className="w-full bg-gray-100 p-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500" 
            onChange={(e) => setData({...data, email: e.target.value})} 
          />
          <input 
            type="text" placeholder="OTP კოდი" 
            className="w-full bg-gray-100 p-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500" 
            onChange={(e) => setData({...data, otpCode: e.target.value})} 
          />
          <input 
            type="password" placeholder="ახალი პაროლი" 
            className="w-full bg-gray-100 p-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500" 
            onChange={(e) => setData({...data, newPassword: e.target.value})} 
          />
          <button className="w-full bg-blue-600 text-white py-4 rounded-2xl font-medium hover:bg-blue-700 transition">
            პაროლის შეცვლა
          </button>
        </form>
      </div>
    </div>
  );
}
export default ResetPassword;