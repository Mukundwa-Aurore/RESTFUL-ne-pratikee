import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiTrash2, FiShoppingBag } from 'react-icons/fi';

const Cart = () => {
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const loadCart = () => {
    api.get('/cart')
      .then((res) => setCart(res.data.data))
      .catch(() => toast.error('Failed to load cart'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadCart(); }, []);

  const removeItem = async (id) => {
    await api.delete(`/cart/${id}`);
    toast.success('Item removed');
    loadCart();
  };

  const placeOrder = async () => {
    if (!cart.items?.length) {
      toast.error('Your cart is empty. Add items before placing an order.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/orders', { remarks });
      toast.success('Order submitted successfully');
      navigate('/orders');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Order failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="skeleton h-48 rounded-xl" />;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <h1 className="text-2xl font-bold text-ink dark:text-white">Shopping Cart</h1>

      {cart.items.length === 0 ? (
        <div className="card p-12 text-center dark:bg-gray-800">
          <FiShoppingBag className="w-12 h-12 text-ink-subtle mx-auto mb-3" />
          <p className="text-ink-muted">Your cart is empty</p>
        </div>
      ) : (
        <>
          <div className="card divide-y divide-border dark:bg-gray-800 dark:divide-gray-700">
            {cart.items.map((item) => (
              <div key={item.id} className="p-4 flex justify-between items-center">
                <div>
                  <p className="font-semibold text-ink dark:text-white">
                    {item.extinguisher.productName || item.extinguisher.serialNumber}
                  </p>
                  <p className="text-sm text-ink-muted">Qty: {item.quantity} × ${item.extinguisher.unitPrice}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold">${(item.quantity * item.extinguisher.unitPrice).toFixed(2)}</span>
                  <button type="button" onClick={() => removeItem(item.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="card p-5 dark:bg-gray-800">
            <label className="block text-sm font-semibold mb-2 dark:text-gray-200">Order notes (optional)</label>
            <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} className="input-base dark:bg-gray-900 dark:border-gray-600 dark:text-white" rows={2} />
            <div className="flex justify-between items-center mt-4">
              <p className="text-xl font-bold dark:text-white">Total: ${cart.total.toFixed(2)}</p>
              <button type="button" onClick={placeOrder} disabled={submitting} className="btn-primary bg-teal-600 hover:bg-teal-700">
                {submitting ? 'Submitting…' : 'Place Order'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;
