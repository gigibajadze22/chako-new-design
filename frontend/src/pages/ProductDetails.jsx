import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../api/axiosConfig';
import toast from 'react-hot-toast';
import PageWrapper from '../components/PageWrapper';

function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(`/products/${id}`)
      .then(res => {
        if (res.data) {
          setProduct(res.data);
          const mainImg = res.data.image;
          const additionalImgs = res.data.images?.map(img => img.image_path) || [];
          setGallery([mainImg, ...additionalImgs]);
        }
      })
      .catch(err => {
        console.error(err);
        toast.error("პროდუქტის ჩატვირთვა ვერ მოხერხდა");
      })
      .finally(() => setLoading(false));
  }, [id]);

  const nextSlide = () => setCurrentIndex((prev) => (prev === gallery.length - 1 ? 0 : prev + 1));
  const prevSlide = () => setCurrentIndex((prev) => (prev === 0 ? gallery.length - 1 : prev - 1));

  const addToCart = () => {
    // ⭐️ ავტორიზაციის შემოწმება
    const isAuthenticated = localStorage.getItem('userName'); 

    if (!isAuthenticated) {
      toast.error("კალათაში დასამატებლად გაიარეთ ავტორიზაცია!");
      return;
    }

    if (!product) return; // უსაფრთხოებისთვის

    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existing = cart.find(item => item.product_id === product.product_id);
    
    if (existing) {
      existing.quantity += parseInt(quantity);
    } else {
      cart.push({
        product_id: product.product_id,
        product_name: product.product_name,
        price: product.price,
        image: gallery[0],
        quantity: parseInt(quantity)
      });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('storage'));
    toast.success("დაემატა კალათაში!");
  };

  // თუ იტვირთება, ვაჩვენებთ Loading-ს
  if (loading) return (
    <PageWrapper>
      <div className="flex justify-center items-center h-screen font-bold text-gray-400">
        იტვირთება...
      </div>
    </PageWrapper>
  );

  // თუ პროდუქტი ვერ მოიძებნა, რომ გვერდი არ გათეთრდეს
  if (!product) return (
    <PageWrapper>
      <div className="text-center py-20 font-bold text-red-500">
        პროდუქტი ვერ მოიძებნა!
      </div>
    </PageWrapper>
  );

  return (
    <PageWrapper>
      <div className="max-w-6xl mx-auto py-16 px-6">
        <div className="bg-white/80 backdrop-blur-xl border border-gray-100 rounded-[2.5rem] p-8 grid md:grid-cols-2 gap-12 shadow-xl">
          
          {/* გალერეის სექცია */}
          <div className="relative bg-gray-50 rounded-[2rem] h-[450px] flex items-center justify-center overflow-hidden border border-gray-50 group">
            {gallery.length > 0 ? (
              <img 
                src={`http://localhost:3000/${gallery[currentIndex]?.replace(/\\/g, '/')}`} 
                className="max-h-full object-contain p-6 transition-transform duration-500 group-hover:scale-105" 
                alt={product.product_name}
              />
            ) : (
              <div className="text-gray-300 italic">სურათი არ არის</div>
            )}
            
            {gallery.length > 1 && (
              <>
                <button onClick={prevSlide} className="absolute left-4 p-3 bg-white/90 hover:bg-white rounded-full shadow-lg transition-all active:scale-90"><ChevronLeft size={20}/></button>
                <button onClick={nextSlide} className="absolute right-4 p-3 bg-white/90 hover:bg-white rounded-full shadow-lg transition-all active:scale-90"><ChevronRight size={20}/></button>
              </>
            )}
          </div>

          {/* ინფორმაციის სექცია */}
          <div className="flex flex-col justify-center">
            <h1 className="text-4xl font-black mb-3 text-gray-900 leading-tight">
              {product.product_name}
            </h1>
            <p className="text-blue-600 text-3xl font-black mb-8">
              {product.price} ₾
            </p>
            
            <div className="space-y-6">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">რაოდენობა</label>
                <div className="flex gap-4">
                  <input 
                    type="number" 
                    min="1" 
                    value={quantity} 
                    onChange={(e) => setQuantity(e.target.value)} 
                    className="w-24 p-4 bg-gray-50 border-none rounded-2xl text-center font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                  />
                  <button 
                    onClick={addToCart} 
                    className="flex-1 bg-black text-white py-4 rounded-2xl font-bold hover:bg-gray-800 active:scale-[0.98] transition-all shadow-xl shadow-black/10"
                  >
                    კალათაში დამატება
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </PageWrapper>
  );
}

export default ProductDetails;