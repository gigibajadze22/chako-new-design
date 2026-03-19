import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import toast from 'react-hot-toast';
import { Trash2, MapPin, Phone, Calendar, User } from 'lucide-react'; 
import PageWrapper from '../components/PageWrapper';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const userRole = localStorage.getItem('role'); 

  const fetchOrders = async () => {
    try {
      const endpoint = userRole === 'admin' ? '/orders/all' : '/orders/myorders';
      const { data } = await api.get(endpoint);
      setOrders([...data].reverse());
    } catch (err) {
      console.error(err);
      toast.error("მონაცემების წაკითხვა ვერ მოხერხდა");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId, newStatus) => {
    try {
      await api.put(`/orders/status/${orderId}`, { status: newStatus });
      toast.success("სტატუსი განახლდა");
      fetchOrders(); 
    } catch (err) {
      toast.error("შეცდომა განახლებისას");
    }
  };

  const deleteOrder = async (orderId) => {
    if (window.confirm("ნამდვილად გსურთ ამ შეკვეთის წაშლა?")) {
      try {
        await api.delete(`/orders/${orderId}`);
        toast.success("შეკვეთა წაიშალა");
        setOrders(orders.filter(order => order.id !== orderId));
      } catch (err) {
        toast.error("წაშლა ვერ მოხერხდა");
      }
    }
  };

  const statusTranslations = {
    'Ordered': { text: 'მიღებულია', color: 'bg-amber-100 text-amber-700' },
    'Shipped': { text: 'გზაშია', color: 'bg-blue-100 text-blue-700' },
    'Delivered': { text: 'ჩაბარებულია', color: 'bg-emerald-100 text-emerald-700' }
  };

  if (loading) return (
    <PageWrapper>
      <div className="flex flex-col justify-center items-center h-screen gap-4">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="font-bold text-gray-500">იტვირთება...</p>
      </div>
    </PageWrapper>
  );

  return (
    <PageWrapper>
      <div className="max-w-5xl mx-auto py-16 px-6 font-sans">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight mb-2 uppercase italic">
              {userRole === 'admin' ? 'შეკვეთების მართვა' : 'ჩემი შეკვეთები'}
            </h1>
            <p className="text-gray-500 font-medium">სულ {orders.length} შეკვეთა</p>
          </div>
        </div>
        
        <div className="flex flex-col gap-6">
          {orders.map((order) => {
            const statusInfo = statusTranslations[order.status] || { text: order.status, color: 'bg-gray-100' };
            const totalPrice = (order.quantity * (order.product?.price || 0)).toFixed(2);

            return (
              <div key={order.id} className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-md transition-all">
                <div className="flex flex-wrap md:flex-nowrap items-start gap-6">
                  
                  {/* პროდუქტის ფოტო */}
                  <div className="w-24 h-24 bg-gray-50 rounded-3xl p-2 flex-shrink-0 border border-gray-50">
                    <img 
                      src={`http://localhost:3000/${order.product?.image?.replace(/\\/g, '/')}`} 
                      className="w-full h-full object-contain mix-blend-multiply"
                      alt="product"
                    />
                  </div>

                  {/* ძირითადი ინფო */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="font-bold text-xl text-gray-900 uppercase italic">{order.product?.product_name}</h3>
                      <span className={`text-[10px] px-2.5 py-1 rounded-full font-black uppercase tracking-wider ${statusInfo.color}`}>
                        {statusInfo.text}
                      </span>
                    </div>

                    {/* დეტალები: მხოლოდ ადმინისთვის ⭐️ */}
                    {userRole === 'admin' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-2 gap-x-4 mb-4 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <User size={14} className="text-blue-500" />
                          <span className="font-bold">{order.user?.email}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone size={14} className="text-green-500" />
                          <span className="font-bold">{order.phoneNumber || 'არ არის'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin size={14} className="text-red-500" />
                          <span className="font-bold">{order.city}, {order.streetAddress}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <Calendar size={14} />
                          <span>{new Date(order.createdAt).toLocaleString('ka-GE')}</span>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-6 text-sm">
                      <p className="text-gray-500 uppercase text-[10px] font-black italic">რაოდენობა: <span className="text-gray-900 text-sm">{order.quantity}</span></p>
                      <p className="text-gray-500 uppercase text-[10px] font-black italic">ჯამი: <span className="text-blue-600 text-sm">{totalPrice} ₾</span></p>
                    </div>
                  </div>
                  
                  {/* მოქმედებები */}
                  <div className="flex flex-col gap-3 items-end">
                    {userRole === 'admin' && (
                      <select 
                        value={order.status} 
                        onChange={(e) => updateStatus(order.id, e.target.value)}
                        className="bg-gray-100 border-none font-bold py-2 px-4 rounded-xl text-xs cursor-pointer outline-none"
                      >
                        <option value="Ordered">მიღებულია</option>
                        <option value="Shipped">გზაშია</option>
                        <option value="Delivered">ჩაბარებულია</option>
                      </select>
                    )}
                    
                    <div className="flex gap-2">
                       {userRole !== 'admin' && (
                         <span className="text-[10px] font-bold text-gray-300 uppercase mt-2">
                           {new Date(order.createdAt).toLocaleDateString('ka-GE')}
                         </span>
                       )}
                       <button 
                        onClick={() => deleteOrder(order.id)}
                        className="p-2.5 bg-red-50 text-red-400 rounded-xl hover:bg-red-500 hover:text-white transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      </div>
    </PageWrapper>
  );
}

export default Orders;