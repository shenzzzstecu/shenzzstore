import { Link, NavLink } from 'react-router-dom';
import { VolumeControl } from '../ui/VolumeControl';

const links = [
  { to: '/robux', label: 'Robux' },
  { to: '/cinematic', label: 'Cinematic' },
  { to: '/lacak', label: 'Lacak Pesanan' },
  { to: '/sosial', label: 'Sosial Media' },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-surfaceline/80 bg-black/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link to="/home" className="font-display text-lg font-bold tracking-wide text-paper">
          SHENZZ<span className="text-blue-glow">STORE</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `font-body text-sm transition-colors ${isActive ? 'text-blue-glow' : 'text-muted hover:text-paper'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:block">
          <VolumeControl />
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 overflow-x-auto border-t border-surfaceline/60 px-5 py-2 md:hidden">
        <div className="flex gap-4">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `whitespace-nowrap font-body text-xs ${isActive ? 'text-blue-glow' : 'text-muted'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>
        <VolumeControl />
      </div>
    </header>
  );
}
