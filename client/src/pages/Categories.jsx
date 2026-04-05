import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { 
  Tags, 
  Plus, 
  Trash2, 
  Edit3, 
  Info,
  X
} from 'lucide-react';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ nombre: '', descripcion: '' });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data } = await api.get('/categories');
      setCategories(data);
    } catch (err) {
      console.error("Error fetching categories", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/categories', formData);
      setIsModalOpen(false);
      setFormData({ nombre: '', descripcion: '' });
      fetchCategories();
    } catch (err) {
      alert("Error al crear categoría");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Está seguro? Esto podría afectar a los productos asociados.")) return;
    try {
      await api.delete(`/categories/${id}`);
      fetchCategories();
    } catch (err) {
      alert("No se puede eliminar una categoría que tiene productos asociados.");
    }
  };

  return (
    <div className="max-w-4xl space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Categorías</h1>
          <p className="text-slate-500 mt-1">Organice sus productos por grupos</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 shadow-lg shadow-primary-200 transition-all active:scale-95"
        >
          <Plus className="w-5 h-5" /> Nueva Categoría
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-start group hover:shadow-md transition-all">
            <div className="flex gap-4">
              <div className="p-3 bg-slate-50 rounded-xl text-slate-400 group-hover:text-primary-500 transition-colors">
                <Tags className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-lg">{cat.nombre}</h3>
                <p className="text-sm text-slate-500 mt-1">{cat.descripcion || 'Sin descripción'}</p>
              </div>
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button className="p-2 text-slate-400 hover:text-blue-500"><Edit3 className="w-5 h-5"/></button>
              <button onClick={() => handleDelete(cat.id)} className="p-2 text-slate-400 hover:text-red-500"><Trash2 className="w-5 h-5"/></button>
            </div>
          </div>
        ))}

        {categories.length === 0 && !loading && (
          <div className="col-span-2 py-20 text-center text-slate-400">
            <Info className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>No hay categorías registradas</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl scale-in-center">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 rounded-t-3xl">
              <h2 className="text-xl font-bold text-slate-800">Nueva Categoría</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Nombre de la Categoría</label>
                <input required value={formData.nombre} onChange={e => setFormData({...formData, nombre: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" placeholder="Ej: Bebidas, Snacks..."/>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Descripción (Opcional)</label>
                <textarea value={formData.descripcion} onChange={e => setFormData({...formData, descripcion: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none" rows="3" placeholder="Descripción breve..."/>
              </div>
              <button type="submit" className="w-full py-4 bg-primary-600 text-white font-black rounded-2xl hover:bg-primary-700 shadow-xl shadow-primary-200 transition-all active:scale-95">
                Guardar Categoría
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
