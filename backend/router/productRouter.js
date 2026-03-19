// productRouter.js
import express from 'express';
import { productUpload } from '../middleware/upload.js';
import { 
  getProducts, 
  createProduct, 
  updateProduct, 
  deleteProduct, 
  buyProduct, 
  getProductById,
  getSettings,
  updateSettings 
} from '../Controller/productController.js'; 
import { auth, isAdmin } from '../middleware/auth.js';

const productRouter = express.Router();

// 1. ⭐️ ჯერ მოდის სტატიკური/სპეციფიკური როუტები (რომ 404 არ მოხდეს)
productRouter.get('/settings/:key', getSettings);
productRouter.put('/settings/:key', auth, isAdmin, updateSettings);

// 2. ⭐️ ფოტოს ატვირთვის როუტი
productRouter.post('/upload-image', auth, isAdmin, productUpload, (req, res) => {
  try {
    const file = req.files?.image ? req.files.image[0] : null;
    if (!file) return res.status(400).json({ message: "ფაილი ვერ მოიძებნა" });
    
    const imageUrl = `http://localhost:3000/uploads/${file.filename}`;
    res.status(200).json({ imageUrl });
  } catch (error) {
    res.status(500).json({ message: "შეცდომა ატვირთვისას" });
  }
});

// 3. ⭐️ პროდუქტების მთავარი როუტები (აი აქ იყო შეცდომა)
// GET: http://localhost:3000/chako/products
productRouter.get('/', getProducts); 
productRouter.post('/', auth, isAdmin, productUpload, createProduct);

// 4. ⭐️ ID-ზე დამოკიდებული როუტები
productRouter.get('/:id', getProductById);
productRouter.put('/:id', auth, isAdmin, productUpload, updateProduct);
productRouter.delete('/:id', auth, isAdmin, deleteProduct);
productRouter.post('/buy/:id', auth, buyProduct);

export default productRouter;