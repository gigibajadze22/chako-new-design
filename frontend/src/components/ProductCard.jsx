import { Link } from 'react-router-dom';

function ProductCard({ product }) {
  // სურათის სწორი გზა (Static files)
  const imageUrl = product.image 
    ? `http://localhost:3000/${product.image.replace(/\\/g, '/')}` 
    : '/placeholder.jpg';

  return (
    <div className="bg-white rounded-2xl border shadow-sm hover:shadow-xl transition-all overflow-hidden">
      <Link to={`/products/${product.product_id}`}>
        <img 
          src={imageUrl} 
          alt={product.product_name} 
          className="w-full h-56 object-cover" 
          onError={(e) => e.target.src = '/placeholder.jpg'} // თუ სურათი არ იტვირთება
        />
        <div className="p-4">
          <h3 className="font-bold text-lg">{product.product_name}</h3>
          <p className="text-gray-500 text-sm mb-2">{product.category}</p>
          <div className="flex justify-between items-center mt-4">
            <span className="font-black text-blue-600">{product.price} ₾</span>
            <button className="bg-black text-white text-sm px-4 py-2 rounded-lg">ნახვა</button>
          </div>
        </div>
      </Link>
    </div>
  );
}

export default ProductCard;