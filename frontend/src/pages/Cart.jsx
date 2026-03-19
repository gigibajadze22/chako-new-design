import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import toast from 'react-hot-toast';
import PageWrapper from '../components/PageWrapper';
import { FaTrash, FaPlus, FaTools, FaSave } from 'react-icons/fa';

function Cart() {
  const [cart, setCart] = useState([]);
  const [formData, setFormData] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formSettings, setFormSettings] = useState({ 
    cities: ["თბილისი", "ქუთაისი", "ბათუმი"],
    fields: [
      { id: "phoneNumber", label: "ტელეფონი", placeholder: "+995", type: "text" },
      { id: "streetAddress", label: "ზუსტი მისამართი", placeholder: "ქუჩა, ბინა...", type: "text" }
    ]
  });
  const [newItem, setNewItem] = useState({ type: 'city', value: '' });
  const navigate = useNavigate();
  const isAdmin = localStorage.getItem("role") === "admin";

  useEffect(() => {
    setCart(JSON.parse(localStorage.getItem('cart') || '[]'));
    fetchSettings();
  }, []);

  // ⭐️ ეს ფუნქცია აახლებს კალათასაც და ნავბარსაც
  const updateCartState = (newCart) => {
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
    window.dispatchEvent(new Event('storage')); 
  };

  const fetchSettings = async () => {
    try {
      const res = await api.get('/products/settings/cart_form');
      if (res.data && res.data.cities) setFormSettings(res.data);
    } catch (err) { console.log("Default settings used"); }
  };

  const handleSaveSettings = async () => {
    setLoading(true);
    try {
      await api.put('/products/settings/cart_form', { data: formSettings });
      setIsEditing(false);
      toast.success("ფორმა განახლდა");
    } catch (err) { toast.error("შეცდომა შენახვისას"); }
    finally { setLoading(false); }
  };

  const addCity = () => {
    if (!newItem.value.trim()) return;
    setFormSettings(prev => ({ ...prev, cities: [...prev.cities, newItem.value.trim()] }));
    setNewItem({ ...newItem, value: '' });
  };

  const addField = () => {
    if (!newItem.value.trim()) return;
    const newField = { id: Date.now().toString(), label: newItem.value, placeholder: newItem.value, type: "text" };
    setFormSettings(prev => ({ ...prev, fields: [...prev.fields, newField] }));
    setNewItem({ ...newItem, value: '' });
  };

  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const placeOrder = async () => {
    for (let field of formSettings.fields) {
      if (!formData[field.id]) { toast.error(`შეავსეთ: ${field.label}`); return; }
    }
    if (!formData.city) { toast.error("აირჩიეთ ქალაქი"); return; }
    try {
      const currentCart = await api.get('/cart');
      for (const item of currentCart.data) { await api.delete(`/cart/${item.id}`); }
      for (const item of cart) {
        await api.post('/cart/add', { product_id: item.product_id, quantity: item.quantity });
      }
      await api.post('/cart/checkout', { ...formData });
      toast.success("შეკვეთა გაფორმდა!");
      localStorage.removeItem('cart');
      updateCartState([]); // ნავბარის გასასუფთავებლად
      navigate('/myorders');
    } catch (err) { toast.error("შეცდომა შეკვეთისას"); }
  };

  return (
    <PageWrapper>
      <div className="max-w-4xl mx-auto py-20 px-6">
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-4xl font-black italic uppercase tracking-tighter">კალათა</h1>
          {isAdmin && (
            <button onClick={() => isEditing ? handleSaveSettings() : setIsEditing(true)} 
              className={`flex items-center gap-2 px-6 py-2 rounded-xl font-bold text-xs transition-all ${isEditing ? 'bg-green-600 text-white' : 'bg-gray-100 hover:bg-black hover:text-white'}`}>
              {isEditing ? <FaSave/> : <FaTools/>} {isEditing ? "შენახვა" : "ფორმის მართვა"}
            </button>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-10">
            <div className="bg-gray-50 p-8 rounded-3xl border">
              <h3 className="font-black text-sm mb-4">ქალაქები</h3>
              <div className="flex flex-wrap gap-2 mb-4">
                {formSettings.cities.map((city, idx) => (
                  <div key={idx} className="bg-white px-4 py-2 rounded-full border flex items-center gap-2 font-bold text-sm">
                    {city} <button onClick={() => setFormSettings({...formSettings, cities: formSettings.cities.filter((_, i) => i !== idx)})} className="text-red-500"><FaTrash size={10}/></button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input type="text" placeholder="ახალი ქალაქი" className="flex-1 p-3 rounded-xl border outline-none" 
                  value={newItem.type === 'city' ? newItem.value : ''} onChange={(e) => setNewItem({type: 'city', value: e.target.value})} />
                <button onClick={addCity} className="bg-black text-white px-6 rounded-xl"><FaPlus/></button>
              </div>
            </div>

            <div className="bg-gray-50 p-8 rounded-3xl border">
              <h3 className="font-black text-sm mb-4">დამატებითი ველები</h3>
              <div className="space-y-3 mb-4">
                {formSettings.fields.map((f) => (
                  <div key={f.id} className="bg-white p-4 rounded-2xl border flex justify-between items-center font-bold">
                    {f.label} <button onClick={() => setFormSettings({...formSettings, fields: formSettings.fields.filter(field => field.id !== f.id)})} className="text-red-500"><FaTrash size={14}/></button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input type="text" placeholder="ველის სახელი" className="flex-1 p-3 rounded-xl border outline-none" 
                  value={newItem.type === 'field' ? newItem.value : ''} onChange={(e) => setNewItem({type: 'field', value: e.target.value})} />
                <button onClick={addField} className="bg-blue-600 text-white px-6 rounded-xl font-bold">დამატება</button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {cart.map((item, index) => (
              <div key={index} className="flex items-center gap-6 bg-white p-6 rounded-3xl border shadow-sm">
                <img src={item.image?.startsWith('http') ? item.image : `http://localhost:3000/${item.image?.replace(/\\/g, '/')}`} className="w-20 h-20 object-contain" />
                <div className="flex-1">
                  <h3 className="font-bold text-xl uppercase italic">{item.product_name}</h3>
                  <div className="flex items-center gap-4 mt-2">
                    <button onClick={() => {
                      const updated = [...cart];
                      updated[index].quantity = Math.max(1, updated[index].quantity - 1);
                      updateCartState(updated);
                    }} className="bg-gray-100 px-3 py-1 rounded-lg">-</button>
                    <span className="font-bold">{item.quantity}</span>
                    <button onClick={() => {
                      const updated = [...cart];
                      updated[index].quantity += 1;
                      updateCartState(updated);
                    }} className="bg-gray-100 px-3 py-1 rounded-lg">+</button>
                  </div>
                </div>
                <button onClick={() => updateCartState(cart.filter((_, i) => i !== index))} className="text-red-500 font-bold uppercase text-[10px]">წაშლა</button>
              </div>
            ))}

            {cart.length > 0 && (
              <div className="bg-gray-50 p-8 rounded-[2.5rem] border space-y-4">
                {formSettings.fields.map((field) => (
                  <div key={field.id}>
                    <label className="text-[10px] font-black uppercase text-gray-400 ml-2 mb-1 block">{field.label}</label>
                    <input type="text" placeholder={field.label} className="w-full p-4 rounded-2xl border outline-none bg-white font-medium"
                      onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })} />
                  </div>
                ))}
                <div>
                  <label className="text-[10px] font-black uppercase text-gray-400 ml-2 mb-1 block">ქალაქი</label>
                  <select className="w-full p-4 rounded-2xl border outline-none bg-white font-medium"
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}>
                    <option value="">აირჩიეთ...</option>
                    {formSettings.cities.map((city, idx) => (<option key={idx} value={city}>{city}</option>))}
                  </select>
                </div>
                <div className="pt-6 border-t flex flex-col items-end">
                  <h2 className="text-3xl font-black italic mb-6">ჯამი: {totalPrice.toFixed(2)} ₾</h2>
                  <button onClick={placeOrder} className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black uppercase">შეკვეთა</button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </PageWrapper>
  );
}
export default Cart;