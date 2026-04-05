import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Tags, 
  BarChart3, 
  LogOut, 
  User,
  Settings
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', roles: ['ADMIN', 'EMPLEADO'] },
    { name: 'Ventas (POS)', icon: ShoppingCart, path: '/pos', roles: ['ADMIN', 'EMPLEADO'] },
    { name: 'Productos', icon: Package, path: '/products', roles: ['ADMIN', 'EMPLEADO'] },
    { name: 'Categorías', icon: Tags, path: '/categories', roles: ['ADMIN'] },
    { name: 'Reportes', icon: BarChart3, path: '/reports', roles: ['ADMIN'] },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-900 text-slate-300 flex flex-col shadow-2xl z-50">
      {/* Brand Header */}
      <div className="p-8 flex items-center gap-3 border-b border-slate-800">
        <div className="p-2 bg-primary-600 rounded-lg shadow-lg shadow-primary-500/20">
          <Package className="w-6 h-6 text-white" />
        </div>
        <span className="text-xl font-bold text-white tracking-tight">StockFlow</span>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-1 mt-4">
        {menuItems.map((item) => {
          if (item.roles.includes(user?.rol)) {
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => 
                  `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                    isActive 
                      ? 'bg-primary-600/10 text-primary-400 border border-primary-600/20 shadow-sm' 
                      : 'hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                <span className="font-medium text-sm">{item.name}</span>
                <div className="flex-1"></div>
              </NavLink>
            );
          }
          return null;
        })}
      </nav>

      {/* User Status Section */}
      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-xl mb-3">
          <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center">
            <User className="w-5 h-5 text-slate-300" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-white truncate w-32">{user?.nombre}</span>
            <span className="text-xs text-slate-500 uppercase tracking-wider">{user?.rol}</span>
          </div>
        </div>
        
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-500/10 hover:text-red-400 text-slate-400 transition-all duration-200 group"
        >
          <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
          <span className="font-semibold text-sm">Cerrar Sesión</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
