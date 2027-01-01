'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const MODULES = [
  { id: 'transportation', title: 'Transportation & Logistics', viTitle: 'Quản lý Vận tải', desc: 'Fleet management and shipments.', url: 'http://localhost:3002', icon: '🚚', badge: 'Port 3002', color: 'from-blue-600 to-cyan-600' },
  { id: 'farm', title: 'Farm Management', viTitle: 'Quản lý Nông trại', desc: 'Crop monitoring and livestock tracking.', url: 'http://localhost:3003', icon: '🌾', badge: 'Port 3003', color: 'from-emerald-600 to-green-600' },
  { id: 'construction', title: 'Construction & Projects', viTitle: 'Quản lý Xây dựng', desc: 'Site management and budgeting.', url: 'http://localhost:3004', icon: '🏗️', badge: 'Port 3004', color: 'from-amber-600 to-orange-600' },
  { id: 'finance', title: 'Finance & Accounting', viTitle: 'Tài chính & Kế toán', desc: 'General ledger and invoicing.', url: 'http://localhost:3005', icon: '💰', badge: 'Port 3005', color: 'from-indigo-600 to-violet-600' },
  { id: 'hr', title: 'HR & Payroll', viTitle: 'Nhân sự & Lương', desc: 'Employee records and payroll calculation.', url: 'http://localhost:3006', icon: '👥', badge: 'Port 3006', color: 'from-rose-600 to-pink-600' },
  { id: 'inventory', title: 'Inventory & Warehouse', viTitle: 'Quản lý Kho', desc: 'Stock levels and warehouse locations.', url: 'http://localhost:3007', icon: '📦', badge: 'Port 3007', color: 'from-purple-600 to-indigo-600' },
];

export default function LauncherDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; email: string; name?: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const API_URL = process.env.NEXT_PUBLIC_API_URL;
    if (!API_URL && typeof window !== 'undefined' && window.location.hostname !== 'localhost') {
      console.error('NEXT_PUBLIC_API_URL is not configured.');
      setLoading(false);
      return;
    }
    const resolvedApiUrl = API_URL || 'http://localhost:8080';
    fetch(`${resolvedApiUrl}/auth/me`, {
      credentials: 'include',
      headers: {
        'ngrok-skip-browser-warning': 'true',
      },
    })
      .then(async (res) => {
        if (!res.ok) { router.push('/login'); return; }
        const data = await res.json();
        setUser(data.user);
      })
      .catch(() => router.push('/login'))
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
      await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'ngrok-skip-browser-warning': 'true',
        },
      });
    } catch (e) {
      console.error(e);
    } finally {
      router.push('/login');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-blue-600 flex items-center justify-center text-xl shadow-lg">⚡</div>
            <div>
              <span className="font-bold text-lg text-white">Ecosystem ERP</span>
              <span className="text-xs ml-2 px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">Shell Portal</span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-medium text-white">{user?.name || 'Administrator'}</div>
              <div className="text-xs text-slate-400">{user?.email}</div>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-slate-800 hover:bg-red-600/20 hover:text-red-400 border border-slate-700 text-slate-300 text-sm font-medium rounded-xl transition cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-10">
        <div className="mb-10">
          <h1 className="text-3xl font-extrabold text-white">ERP Module Launcher</h1>
          <p className="text-slate-400 mt-2 text-sm max-w-2xl">
            Select an enterprise module below to launch your workspace with active session state.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MODULES.map((mod) => (
            <div key={mod.id} className="group bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-6 transition-all duration-300 hover:shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${mod.color} flex items-center justify-center text-2xl shadow-lg`}>
                    {mod.icon}
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 border border-slate-700">
                    {mod.badge}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition">{mod.title}</h3>
                <div className="text-xs font-medium text-blue-400/80 mb-2">{mod.viTitle}</div>
                <p className="text-sm text-slate-400 leading-relaxed mb-6">{mod.desc}</p>
              </div>
              <a
                href={mod.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 bg-slate-800 hover:bg-blue-600 text-slate-200 hover:text-white font-medium rounded-xl transition text-sm flex items-center justify-center space-x-2 border border-slate-700 hover:border-transparent"
              >
                <span>Launch Module</span>
                <span>→</span>
              </a>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
