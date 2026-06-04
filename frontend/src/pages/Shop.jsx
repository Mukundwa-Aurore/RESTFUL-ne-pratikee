import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiShoppingCart, FiPlus } from 'react-icons/fi';

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/catalog')
      .then((res) => setProducts(res.data.data))
      .catch(() => toast.error('Failed to load catalog'))
      .finally(() => setLoading(false));
  }, []);

  const addToCart = async (id) => {
    try {
      await api.post('/cart', { extinguisherId: id, quantity: 1 });
      toast.success('Added to cart');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Could not add to cart');
    }
  };

  if (loading) {
    return <div className="skeleton h-64 rounded-xl" />;
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-ink dark:text-white">Fire Extinguisher Shop</h1>
          <p className="text-sm text-ink-muted dark:text-gray-400">Browse and order certified equipment</p>
        </div>
        <Link to="/cart" className="btn-primary">
          <FiShoppingCart className="w-4 h-4" /> View Cart
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((p) => (
          <div key={p.id} className="card p-5 flex flex-col dark:bg-gray-800 dark:border-gray-700 hover:shadow-card-lg transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-teal-50 dark:bg-teal-900/30 flex items-center justify-center mb-3">
              <span className="text-teal-700 dark:text-teal-400 font-bold text-sm">{p.type?.slice(0, 2)}</span>
            </div>
            <h3 className="font-bold text-ink dark:text-white">{p.productName || p.serialNumber}</h3>
            <p className="text-xs text-ink-subtle dark:text-gray-400 mt-1">{p.type} · {p.size}</p>
            <p className="text-lg font-bold text-teal-700 dark:text-teal-400 mt-2">${p.unitPrice?.toFixed(2)}</p>
            <p className="text-xs text-ink-muted">Stock: {p.stockQuantity}</p>
            <button
              type="button"
              onClick={() => addToCart(p.id)}
              className="btn-primary mt-4 w-full bg-teal-600 hover:bg-teal-700"
            >
              <FiPlus className="w-4 h-4" /> Add to Cart
            </button>
          </div>
        ))}
      </div>
      {products.length === 0 && (
        <p className="text-center text-ink-subtle py-12">No products available. Check back later.</p>
      )}
    </div>
  );
};

export default Shop;
