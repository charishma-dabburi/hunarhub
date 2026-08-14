import React from 'react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import axios from 'axios';

const CartPage = () => {
  const { cartItems, removeFromCart, updateQuantity, clearCart, cartTotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(false);
  const [orderSuccess, setOrderSuccess] = React.useState(false);

  const handleCheckout = async () => {
    if (!user) {
      return navigate('/login');
    }
    if (cartItems.length === 0) return;

    setLoading(true);
    try {
      const orderData = {
        orderItems: cartItems.map(item => ({
          name: item.name,
          qty: item.qty,
          image: item.images?.[0] || 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=500',
          price: item.price,
          product: item._id
        })),
        shippingAddress: {
          address: '123 Main Street',
          city: 'Tech City',
          postalCode: '10001',
          country: 'USA'
        },
        paymentMethod: 'COD',
        itemsPrice: cartTotal,
        shippingPrice: 10,
        totalPrice: cartTotal + 10
      };

      await axios.post('/api/orders', orderData, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      clearCart();
      setOrderSuccess(true);
    } catch (error) {
      console.error('Checkout error', error);
      alert('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 py-16 px-4">
        <div className="max-w-md mx-auto bg-white rounded-2xl shadow-sm p-8 text-center border border-gray-100">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h2>
          <p className="text-gray-500 mb-6 text-sm">Thank you for supporting local entrepreneurs. You can track your order status in your dashboard.</p>
          <Link to="/dashboard/orders" className="block w-full bg-primary text-white font-semibold py-3 rounded-lg hover:bg-indigo-700 transition-colors">
            View My Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Shopping Cart</h1>

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center border border-gray-100 max-w-lg mx-auto">
            <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-700 mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-6 text-sm">Looks like you haven't added any products to your cart yet.</p>
            <Link to="/marketplace" className="inline-flex items-center bg-primary text-white font-medium px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors">
              Explore Marketplace <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map(item => (
                <div key={item._id} className="bg-white rounded-xl shadow-sm p-4 flex items-center justify-between border border-gray-100">
                  <div className="flex items-center space-x-4">
                    <img src={item.images?.[0] || 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=200'} alt={item.name} loading="lazy" className="w-20 h-20 object-cover rounded-lg" />
                    <div>
                      <h3 className="font-bold text-gray-900">{item.name}</h3>
                      <p className="text-primary font-semibold">${item.price.toFixed(2)}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center border border-gray-200 rounded-lg">
                      <button onClick={() => updateQuantity(item._id, item.qty - 1)} className="p-2 text-gray-500 hover:text-primary"><Minus className="w-4 h-4" /></button>
                      <span className="px-3 font-medium text-sm">{item.qty}</span>
                      <button onClick={() => updateQuantity(item._id, item.qty + 1)} className="p-2 text-gray-500 hover:text-primary"><Plus className="w-4 h-4" /></button>
                    </div>
                    <button onClick={() => removeFromCart(item._id)} className="text-red-500 hover:text-red-700 p-2"><Trash2 className="w-5 h-5" /></button>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 h-fit">
              <h2 className="text-lg font-bold text-gray-900 mb-4 border-b pb-4">Order Summary</h2>
              <div className="space-y-2 mb-4 text-sm">
                <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>${cartTotal.toFixed(2)}</span></div>
                <div className="flex justify-between text-gray-600"><span>Estimated Shipping</span><span>$10.00</span></div>
                <div className="border-t pt-2 mt-2 flex justify-between font-bold text-base text-gray-900">
                  <span>Total</span><span>${(cartTotal + 10).toFixed(2)}</span>
                </div>
              </div>
              <button
                onClick={handleCheckout}
                disabled={loading}
                className="w-full bg-primary text-white font-bold py-3 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Proceed to Checkout'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
