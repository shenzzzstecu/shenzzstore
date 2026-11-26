import { NavLink, Outlet } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { Button } from '../ui/Button';

const tabs = [
  { to: '/admin', label: 'Ringkasan', end: true },
  { to: '/admin/pesanan', label: 'Pesanan', end: false },
  { to: '/admin/saldo', label: 'Saldo Masuk', end: false },
  { to: '/admin/robux', label: 'Pengiriman Robux', end: false },
  { to: '/admin/cinematic', label: 'Antrean Cinematic', end: false },
  { to: '/admin/pengaturan', label: 'Pengaturan Toko', end: false },
];

export function AdminLayout() {
  const { session, signOut } = useAdminAuth();

  return (
    <div className="min-h-screen bg-black">
      <header className="sticky top-0 z-30 border-b border-surfaceline bg-black/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div>
            <p className="font-body text-xs uppercase tracking-[0.2em] text-blue-glow/80">Admin Area</p>
            <p className="font-display text-lg font-bold text-paper">SHENZZSTORE</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-muted">{session?.user.email}</span>
            <Button variant="outline" onClick={() => signOut()}>
              Keluar
            </Button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-5 overflow-x-auto px-5 pb-3">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                `whitespace-nowrap font-body text-sm transition-colors ${
                  isActive ? 'text-blue-glow' : 'text-muted hover:text-paper'
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8">
        <Outlet />
      </main>
    </div>
  );
}
