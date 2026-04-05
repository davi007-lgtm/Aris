import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { 
  Calendar, 
  BarChart3, 
  DollarSign, 
  ShoppingBag,
  ChevronRight,
  Search,
  FileText
} from 'lucide-react';

const Reports = () => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSales();
  }, [date]);

  const fetchSales = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/sales/day?date=${date}`);
      setSales(data);
    } catch (err) {
      console.error("Error fetching sales", err);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotalDay = () => {
    return sales.reduce((acc, sale) => acc + parseFloat(sale.total), 0).toFixed(2);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Reportes de Ventas</h1>
          <p className="text-slate-500 mt-1">Historial detallado de transacciones diarias</p>
        </div>
        <div className="flex items-center gap-3 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
          <Calendar className="w-5 h-5 text-primary-500 ml-2" />
          <input 
            type="date" 
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-4 py-2 bg-transparent font-bold text-slate-700 outline-none"
          />
        </div>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-emerald-600 p-8 rounded-3xl text-white shadow-xl shadow-emerald-600/20 flex justify-between items-center overflow-hidden relative">
          <div className="relative z-10">
            <p className="text-emerald-100 font-bold uppercase tracking-widest text-xs mb-1">Total del Día</p>
            <h2 className="text-5xl font-black">${calculateTotalDay()}</h2>
          </div>
          <DollarSign className="w-24 h-24 absolute -right-4 -bottom-4 text-emerald-500 opacity-30 rotate-12" />
        </div>
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex justify-between items-center group hover:border-primary-200 transition-colors">
          <div className="flex flex-col">
            <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-1">Operaciones Realizadas</p>
            <h2 className="text-4xl font-black text-slate-800 group-hover:text-primary-600 transition-colors">{sales.length}</h2>
          </div>
          <ShoppingBag className="w-16 h-16 text-slate-100 group-hover:text-primary-50 transition-colors" />
        </div>
      </div>

      {/* Detailed Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-50 flex items-center gap-3">
          <FileText className="w-5 h-5 text-slate-400" />
          <h3 className="font-bold text-slate-800">Listado de Transacciones</h3>
        </div>
        
        {loading ? (
          <div className="p-20 text-center text-slate-400">Cargando datos...</div>
        ) : sales.length > 0 ? (
          <table className="w-full text-left">
            <thead className="bg-slate-50/50">
              <tr>
                <th className="px-8 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">ID</th>
                <th className="px-8 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Hora</th>
                <th className="px-8 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Atendió</th>
                <th className="px-8 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Total</th>
                <th className="px-8 py-4 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Detalles</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {sales.map((sale) => (
                <tr key={sale.id} className="hover:bg-slate-50 transition-colors cursor-pointer group">
                  <td className="px-8 py-6 font-bold text-slate-800">#{sale.id}</td>
                  <td className="px-8 py-6 text-slate-500 font-medium">{new Date(sale.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2">
                       <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-black text-slate-500 uppercase">{sale.usuario.nombre.substring(0,2)}</div>
                       <span className="text-sm font-bold text-slate-700">{sale.usuario.nombre}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 font-black text-emerald-600 text-lg">${sale.total}</td>
                  <td className="px-8 py-6 text-right">
                    <button className="p-2 bg-slate-100 rounded-lg group-hover:bg-primary-600 group-hover:text-white transition-all">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-20 text-center text-slate-400">
            <Search className="w-12 h-12 mx-auto mb-4 opacity-10" />
            <p className="font-medium">No se registraron ventas en esta fecha</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
