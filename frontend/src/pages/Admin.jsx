import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import toast from 'react-hot-toast';
import { Trash2, Plus, Minus, Package, Edit3, X } from 'lucide-react';

function Admin() {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null); // რეჟიმი: დამატება თუ რედაქტირება
  const [formData, setFormData] = useState({ product_name: '', price: '', category: '', stock: '' });
  const [mainImage, setMainImage] = useState(null);
  const [additionalImages, setAdditionalImages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products');
      setProducts(data);
    } catch (err) {
      toast.error("მონაცემები ვერ ჩაიტვირთა");
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  // რედაქტირების დაწყება
  const startEdit = (product) => {
    setEditingProduct(product.product_id);
    setFormData({
      product_name: product.product_name,
      price: product.price,
      category: product.category,
      stock: product.stock
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // რედაქტირების გაუქმება
  const cancelEdit = () => {
    setEditingProduct(null);
    setFormData({ product_name: '', price: '', category: '', stock: '' });
    setMainImage(null);
    setAdditionalImages([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const data = new FormData();
    data.append('product_name', formData.product_name);
    data.append('price', formData.price);
    data.append('category', formData.category);
    data.append('stock', formData.stock);
    
    if (mainImage) data.append('image', mainImage);
    if (additionalImages.length > 0) {
      Array.from(additionalImages).forEach(file => data.append('additional_images', file));
    }

    try {
      if (editingProduct) {
        // ⭐️ განახლება (ფოტოების გადაწერა)
        await api.put(`/products/${editingProduct}`, data);
        toast.success('პროდუქტი განახლდა!');
      } else {
        // ⭐️ ახლის დამატება
        await api.post('/products', data);
        toast.success('პროდუქტი დაემატა!');
      }
      cancelEdit();
      fetchProducts();
    } catch (error) {
      toast.error('ოპერაცია ვერ მოხერხდა');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("წავშალო პროდუქტი ყველა ფოტოსთან ერთად?")) {
      try {
        await api.delete(`/products/${id}`);
        setProducts(products.filter(p => p.product_id !== id));
        toast.success("წაიშალა");
      } catch (err) { toast.error("ვერ წაიშალა"); }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-5xl mx-auto space-y-10">
        
        {/* მთავარი ფორმა (დამატება/რედაქტირება) */}
        <div className={`bg-white rounded-[2.5rem] p-8 border-2 transition-all ${editingProduct ? 'border-blue-500 shadow-xl' : 'border-transparent shadow-sm'}`}>
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-black">{editingProduct ? 'რედაქტირება' : 'ახალი პროდუქტი'}</h1>
              <p className="text-gray-500">{editingProduct ? 'შეცვალეთ მონაცემები ან ფოტოები' : 'დაამატეთ ახალი ნივთი მაღაზიაში'}</p>
            </div>
            {editingProduct && (
              <button onClick={cancelEdit} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200"><X size={20}/></button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input className="input-style" placeholder="სახელი" value={formData.product_name} onChange={(e)=>setFormData({...formData, product_name: e.target.value})} required />
              <input className="input-style" type="number" placeholder="ფასი" value={formData.price} onChange={(e)=>setFormData({...formData, price: e.target.value})} required />
              <input className="input-style" placeholder="კატეგორია" value={formData.category} onChange={(e)=>setFormData({...formData, category: e.target.value})} required />
              <input className="input-style" type="number" placeholder="მარაგი" value={formData.stock} onChange={(e)=>setFormData({...formData, stock: e.target.value})} required />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="file-upload">
                <label className="label-style">მთავარი ფოტო {editingProduct && '(აირჩიეთ შესაცვლელად)'}</label>
                <input type="file" onChange={(e) => setMainImage(e.target.files[0])} />
              </div>
              <div className="file-upload">
                <label className="label-style">გალერეა {editingProduct && '(ახალი ფოტოები)'}</label>
                <input type="file" multiple onChange={(e) => setAdditionalImages(e.target.files)} />
              </div>
            </div>

            <button disabled={isLoading} className={`w-full py-4 rounded-2xl font-bold text-white transition ${editingProduct ? 'bg-blue-600' : 'bg-black'} hover:opacity-90`}>
              {isLoading ? 'მუშავდება...' : editingProduct ? 'ცვლილებების შენახვა' : 'გამოქვეყნება'}
            </button>
          </form>
        </div>

        {/* სია */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm">
          <h2 className="text-2xl font-black mb-8 flex items-center gap-2"><Package size={24}/> პროდუქტების მართვა</h2>
          <div className="grid gap-4">
            {products.map((p) => (
              <div key={p.product_id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-3xl border border-gray-100">
                <img src={`http://localhost:3000/${p.image?.replace(/\\/g, '/')}`} className="w-16 h-16 object-contain bg-white rounded-xl" alt=""/>
                <div className="flex-1">
                  <h4 className="font-bold">{p.product_name}</h4>
                  <p className="text-xs text-gray-500">{p.price} ₾ | მარაგი: {p.stock}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(p)} className="p-3 bg-blue-50 text-blue-600 rounded-2xl hover:bg-blue-600 hover:text-white transition">
                    <Edit3 size={18} />
                  </button>
                  <button onClick={() => handleDelete(p.product_id)} className="p-3 bg-red-50 text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .input-style { @apply w-full p-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 outline-none transition; }
        .label-style { @apply block text-[10px] font-black uppercase text-gray-400 mb-2 tracking-widest; }
        .file-upload { @apply p-4 border-2 border-dashed border-gray-100 rounded-2xl hover:border-blue-200 transition; }
      `}</style>
    </div>
  );
}

export default Admin;