import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { 
  TrendingUp, 
  AlertTriangle, 
  Package, 
  Clock, 
  ChevronRight,
  ArrowUpRight
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({
    todaySales: 0,
    lowStockCount: 0,
    totalProducts: 0,
    recentSales: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/dashboard/stats');
      setStats(data);
    } catch (err) {
      console.error("Error fetching stats", err);
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    { title: 'Ventas de Hoy', value: `$${stats.todaySales}`, icon: TrendingUp, color: 'bg-emerald-500', shadow: 'shadow-emerald-200' },
    { title: 'Alertas de Stock', value: stats.lowStockCount, icon: AlertTriangle, color: 'bg-amber-500', shadow: 'shadow-amber-200' },
    { title: 'Total Productos', value: stats.totalProducts, icon: Package, color: 'bg-blue-500', shadow: 'shadow-blue-200' },
  ];

  if (loading) return <div className="text-center p-12">Cargando estadísticas...</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-bold text-slate-800">Panel de Control</h1>
        <p className="text-slate-500 mt-1">Resumen general del estado de StockFlow</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow group">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 ${card.color} rounded-xl shadow-lg ${card.shadow} text-white`}>
                <card.icon className="w-5 h-5" />
              </div>
              <ArrowUpRight className="w-5 h-5 text-slate-300 group-hover:text-primary-500 transition-colors" />
            </div>
            <p className="text-slate-500 text-sm font-medium">{card.title}</p>
            <h2 className="text-3xl font-bold text-slate-800 mt-2">{card.value}</h2>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Activity */}
        <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm self-start">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-100 rounded-lg">
                <Clock className="w-5 h-5 text-slate-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">Actividad Reciente</h3>
            </div>
            <button className="text-primary-600 text-sm font-bold hover:text-primary-700 flex items-center gap-1">
              Ver todas <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            {stats.recentSales.length > 0 ? stats.recentSales.map((sale) => (
              <div key={sale.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center border border-slate-200">
                    <Package className="w-5 h-5 text-slate-400 group-hover:text-primary-500 transition-colors" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">Venta #{sale.id}</p>
                    <p className="text-xs text-slate-500">{new Date(sale.fecha).toLocaleString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-800">${sale.total}</p>
                  <p className="text-xs text-slate-400">Por: {sale.usuario.nombre}</p>
                </div>
              </div>
            )) : (
              <p className="text-slate-400 text-center py-8">No hay ventas recientes</p>
            )}
          </div>
        </div>

        {/* Quick Tips or Alerts */}
        <div className="bg-primary-900 p-8 rounded-2xl text-white shadow-xl shadow-primary-900/20 relative overflow-hidden self-start">
          <div className="relative z-10">
            <h3 className="text-xl font-bold mb-4">Stock en Alerta</h3>
            <p className="text-primary-200 mb-6 font-medium">Hay {stats.lowStockCount} productos que están llegando al límite mínimo de stock.</p>
            <button className="px-6 py-3 bg-white text-primary-900 font-bold rounded-xl hover:bg-primary-50 transition-colors shadow-lg active:scale-95">
              Gestionar Inventario
            </button>
          </div>
          {/* Decore Elements */}
          <div className="absolute -right-8 -bottom-8 w-48 h-48 bg-primary-800 rounded-full opacity-50"></div>
          <AlertTriangle className="absolute -right-4 top-4 w-32 h-32 text-primary-800 opacity-20 rotate-12" />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
