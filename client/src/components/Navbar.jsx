import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Box,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Search,
  UserCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-emerald-50 text-emerald-800'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-emerald-400">
            <Box className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Borrow<span className="text-emerald-700">Box</span>
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/marketplace" className={navLinkClass}>
            <span className="inline-flex items-center gap-1.5">
              <Search className="h-4 w-4" />
              Marketplace
            </span>
          </NavLink>

          {isAuthenticated && (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                <span className="inline-flex items-center gap-1.5">
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </span>
              </NavLink>
              <NavLink to="/my-listings" className={navLinkClass}>
                My Listings
              </NavLink>
              <NavLink to="/requests/sent" className={navLinkClass}>
                Borrowing
              </NavLink>
              <NavLink to="/requests/received" className={navLinkClass}>
                Incoming
              </NavLink>
            </>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <Link
                to="/items/new"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800"
              >
                <PlusCircle className="h-4 w-4" />
                List Item
              </Link>
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <UserCircle className="h-4 w-4 text-emerald-700" />
                <span className="max-w-28 truncate">{user?.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Log out"
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-rose-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-slate-800"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            <NavLink
              to="/marketplace"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass}
            >
              Marketplace
            </NavLink>
            {isAuthenticated ? (
              <>
                <NavLink
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  Dashboard
                </NavLink>
                <NavLink
                  to="/my-listings"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  My Listings
                </NavLink>
                <NavLink
                  to="/requests/sent"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  Borrowing Requests
                </NavLink>
                <NavLink
                  to="/requests/received"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  Incoming Requests
                </NavLink>
                <NavLink
                  to="/items/new"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  + List New Item
                </NavLink>
                <NavLink
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  Profile ({user?.name})
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50"
                >
                  Log out
                </button>
              </>
            ) : (
              <div className="mt-2 flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-center text-sm font-semibold text-slate-700"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-center text-sm font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
