import React, { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import { 
  Barcode, 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  CheckCircle,
  AlertCircle,
  Search,
  Image as ImageIcon
} from 'lucide-react';

const POS = () => {
  const [barcode, setBarcode] = useState('');
  const [cart, setCart] = useState([]);
  const [lastScanned, setLastScanned] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  // Mantener el foco en el input del escáner
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleScan = async (e) => {
    e.preventDefault();
    if (!barcode) return;
    
    setError('');
    setSuccess('');

    try {
      const { data } = await api.get(`/products/barcode/${barcode}`);
      addToCart(data);
      setLastScanned(data);
      setBarcode('');
    } catch (err) {
      setError("Producto no encontrado");
      setBarcode('');
    }
    inputRef.current?.focus();
  };

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, cantidad: item.cantidad + 1 } : item
        );
      }
      return [...prev, { ...product, cantidad: 1 }];
    });
  };

  const updateQuantity = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.cantidad + delta);
        return { ...item, cantidad: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const calculateTotal = () => {
    return cart.reduce((acc, item) => acc + (item.cantidad * item.precio_venta), 0).toFixed(2);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const payload = {
        usuario_id: user.id,
        items: cart.map(item => ({
          producto_id: item.id,
          cantidad: item.cantidad,
          precio_unitario: parseFloat(item.precio_venta)
        }))
      };
      await api.post('/sales', payload);
      setSuccess("¡Venta realizada con éxito!");
      setCart([]);
      setLastScanned(null);
    } catch (err) {
      setError(err.response?.data?.error || "Error al procesar la venta");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex gap-8 h-[calc(100vh-120px)] animate-in slide-in-from-bottom duration-500">
      
      {/* --- Left Side: Scanner & Product Preview --- */}
      <div className="flex-1 flex flex-col gap-6">
        <header>
          <h1 className="text-3xl font-bold text-slate-800">Terminal de Ventas (POS)</h1>
          <p className="text-slate-500 mt-1">Escanee los productos para iniciar la venta</p>
        </header>

        {/* Scanner Input */}
        <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
          <form onSubmit={handleScan} className="relative">
            <Barcode className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-primary-500" />
            <input
              ref={inputRef}
              type="text"
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              placeholder="Escanee o escriba el código de barras..."
              className="w-full pl-14 pr-4 py-5 bg-slate-50 border-2 border-slate-100 rounded-2xl text-xl font-medium focus:border-primary-500 outline-none transition-all"
            />
          </form>
          {error && <p className="mt-4 text-red-500 flex items-center gap-2 font-medium"><AlertCircle className="w-5 h-5"/> {error}</p>}
          {success && <p className="mt-4 text-emerald-600 flex items-center gap-2 font-medium"><CheckCircle className="w-5 h-5"/> {success}</p>}
        </div>

        {/* Last Scanned Product Preview */}
        <div className="flex-1 bg-white p-8 rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
          {lastScanned ? (
            <div className="animate-in zoom-in duration-300">
              <div className="w-48 h-48 bg-slate-50 rounded-2xl mb-6 flex items-center justify-center overflow-hidden border border-slate-100">
                {lastScanned.imagen ? (
                  <img src={`http://localhost:3000/${lastScanned.imagen}`} alt={lastScanned.nombre} className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="w-16 h-16 text-slate-200" />
                )}
              </div>
              <h2 className="text-2xl font-bold text-slate-800">{lastScanned.nombre}</h2>
              <p className="text-4xl font-black text-primary-600 mt-2">${lastScanned.precio_venta}</p>
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-1 bg-slate-100 rounded-full text-slate-500 text-sm font-semibold">
                Stock disponible: {lastScanned.stock}
              </div>
            </div>
          ) : (
            <div className="text-slate-300 flex flex-col items-center">
              <Search className="w-20 h-20 mb-4 opacity-20" />
              <p className="text-lg">Ningún producto escaneado</p>
            </div>
          )}
        </div>
      </div>

      {/* --- Right Side: Shopping Cart --- */}
      <div className="w-[450px] bg-slate-900 rounded-3xl flex flex-col shadow-2xl relative overflow-hidden">
        <div className="p-8 border-b border-white/10 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <ShoppingCart className="w-6 h-6 text-primary-400" />
            <h2 className="text-xl font-bold font-primary">Lista de Compra</h2>
          </div>
          <span className="bg-primary-500 text-white text-xs font-black px-3 py-1 rounded-full uppercase">
            {cart.length} Items
          </span>
        </div>

        {/* Cart List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-50">
              <ShoppingCart className="w-12 h-12 mb-3" />
              <p>Carrito vacío</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="bg-white/5 p-4 rounded-2xl flex items-center gap-4 group">
                <div className="flex-1">
                  <h4 className="text-white font-bold text-sm truncate w-40">{item.nombre}</h4>
                  <p className="text-primary-400 font-black text-lg">${(item.precio_venta * item.cantidad).toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-3 bg-white/5 rounded-xl p-1">
                  <button onClick={() => updateQuantity(item.id, -1)} className="p-1 text-white hover:text-primary-400"><Minus className="w-4 h-4"/></button>
                  <span className="text-white font-black w-6 text-center">{item.cantidad}</span>
                  <button onClick={() => updateQuantity(item.id, 1)} className="p-1 text-white hover:text-primary-400"><Plus className="w-4 h-4"/></button>
                </div>
                <button onClick={() => removeFromCart(item.id)} className="p-2 text-white/20 hover:text-red-400 transition-colors"><Trash2 className="w-5 h-5"/></button>
              </div>
            ))
          )}
        </div>

        {/* Checkout Summary */}
        <div className="p-8 bg-black/30 backdrop-blur-md border-t border-white/10 space-y-6">
          <div className="flex justify-between items-center">
            <span className="text-slate-400 font-bold uppercase tracking-widest text-xs">Total a Pagar</span>
            <span className="text-5xl font-black text-white">${calculateTotal()}</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => setCart([])}
              className="py-4 rounded-2xl border-2 border-white/10 text-white font-bold hover:bg-white/5 transition-all active:scale-95"
            >
              Cancelar
            </button>
            <button 
              onClick={handleCheckout}
              disabled={cart.length === 0 || loading}
              className="py-4 bg-primary-500 rounded-2xl text-white font-black hover:bg-primary-600 shadow-xl shadow-primary-500/20 transition-all active:scale-95 disabled:opacity-50"
            >
              {loading ? 'Procesando...' : 'Cobrar'}
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};

export default POS;
