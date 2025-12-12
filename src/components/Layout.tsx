import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Menu, X, LogOut, Home, Users, Calendar, FileText, DollarSign, Beaker, Pill, AlertCircle, BarChart3, Settings } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
}

const roleMenuItems = {
  admin: [
    { label: 'Dashboard', path: '/dashboard', icon: Home },
    { label: 'Patients', path: '/patients', icon: Users },
    { label: 'Staff', path: '/staff', icon: Users },
    { label: 'Appointments', path: '/appointments', icon: Calendar },
    { label: 'Departments', path: '/departments', icon: Settings },
    { label: 'Billing', path: '/billing', icon: DollarSign },
    { label: 'Analytics', path: '/analytics', icon: BarChart3 },
  ],
  doctor: [
    { label: 'Dashboard', path: '/dashboard', icon: Home },
    { label: 'My Patients', path: '/my-patients', icon: Users },
    { label: 'Appointments', path: '/my-appointments', icon: Calendar },
    { label: 'Medical Records', path: '/medical-records', icon: FileText },
    { label: 'Prescriptions', path: '/prescriptions', icon: Pill },
    { label: 'Lab Orders', path: '/lab-orders', icon: Beaker },
  ],
  nurse: [
    { label: 'Dashboard', path: '/dashboard', icon: Home },
    { label: 'Patients', path: '/patients', icon: Users },
    { label: 'Appointments', path: '/appointments', icon: Calendar },
    { label: 'Medical Records', path: '/medical-records', icon: FileText },
    { label: 'Inventory', path: '/inventory', icon: Settings },
  ],
  receptionist: [
    { label: 'Dashboard', path: '/dashboard', icon: Home },
    { label: 'Patients', path: '/patients', icon: Users },
    { label: 'Appointments', path: '/appointments', icon: Calendar },
    { label: 'Billing', path: '/billing', icon: DollarSign },
  ],
  pharmacist: [
    { label: 'Dashboard', path: '/dashboard', icon: Home },
    { label: 'Prescriptions', path: '/prescriptions', icon: Pill },
    { label: 'Inventory', path: '/inventory', icon: Settings },
  ],
  lab_tech: [
    { label: 'Dashboard', path: '/dashboard', icon: Home },
    { label: 'Lab Orders', path: '/lab-orders', icon: Beaker },
    { label: 'Results', path: '/lab-results', icon: FileText },
  ],
  patient: [
    { label: 'Dashboard', path: '/dashboard', icon: Home },
    { label: 'My Records', path: '/my-records', icon: FileText },
    { label: 'Appointments', path: '/my-appointments', icon: Calendar },
    { label: 'Billing', path: '/my-billing', icon: DollarSign },
    { label: 'Lab Results', path: '/my-lab-results', icon: Beaker },
  ],
};

export function Layout({ children }: LayoutProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = user ? (roleMenuItems[user.role as keyof typeof roleMenuItems] || []) : [];

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-gradient-to-b from-blue-900 to-blue-800 text-white transition-all duration-300 flex flex-col`}>
        <div className="p-4 border-b border-blue-700 flex items-center justify-between">
          {sidebarOpen && <h1 className="text-xl font-bold">HMS</h1>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1 hover:bg-blue-700 rounded">
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-blue-100 hover:bg-blue-700'
                }`}
                title={item.label}
              >
                <Icon size={20} />
                {sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-blue-700">
          {sidebarOpen && user && (
            <div className="mb-4 p-2 bg-blue-700 rounded">
              <p className="text-sm font-medium truncate">{user.full_name}</p>
              <p className="text-xs text-blue-200 capitalize">{user.role}</p>
            </div>
          )}
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-blue-100 hover:bg-blue-700 transition-colors"
            title="Sign Out"
          >
            <LogOut size={20} />
            {sidebarOpen && <span className="text-sm">Sign Out</span>}
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-800">Hospital Management System</h2>
            <div className="text-sm text-gray-600">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto">
          <div className="p-6">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
