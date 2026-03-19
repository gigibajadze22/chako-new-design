import { useEffect, useState } from 'react';
import api from '../api/axiosConfig';
import ProductCard from '../components/ProductCard';
import toast from 'react-hot-toast';

function Products() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } catch (error) {
      toast.error('პროდუქტების ჩატვირთვა ვერ მოხერხდა');
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <h1 className="text-4xl font-black mb-10">ჩვენი პროდუქცია</h1>
      {products.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((item) => (
            <ProductCard key={item.product_id} product={item} />
          ))}
        </div>
      ) : (
        <p className="text-gray-500 text-center py-20">ამჟამად პროდუქტები არ არის.</p>
      )}
    </div>
  );
}

export default Products;