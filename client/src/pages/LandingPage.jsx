import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  Leaf,
  PackageCheck,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(16,185,129,0.22),_transparent_55%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Peer-to-Peer Community Sharing
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Why Buy When You Can <span className="text-emerald-400">Borrow?</span>
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-slate-300">
              BorrowBox connects neighbors and communities to lend rarely used items and
              borrow what you need—cameras, tools, sports gear, travel essentials, and
              more—without clutter or unnecessary spending.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500"
              >
                Explore Marketplace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to={isAuthenticated ? '/items/new' : '/register'}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                {isAuthenticated ? 'List an Item' : 'Create Free Account'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            How BorrowBox Works
          </h2>
          <p className="mt-2 text-slate-600">
            Simple, organized borrowing and lending built for everyday communities.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <PackageCheck className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              1. List Idle Items
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Share cameras, drills, camping gear, or books sitting in your closet with
              clear condition, location, and borrowing instructions.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <CalendarCheck className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              2. Request & Approve
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Pick your borrowing dates, send a request, and let lenders approve or
              decline—with automatic conflict prevention for overlapping dates.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              3. Track & Return
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Monitor active loans, initiate returns, and confirm handbacks from your
              dashboard so items seamlessly become available again.
            </p>
          </div>
        </div>
      </section>

      {/* Sustainability Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-emerald-900 p-8 text-white sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-emerald-300">
              <Leaf className="h-5 w-5" />
              <span className="text-sm font-semibold">Sustainable Consumption</span>
            </div>
            <h3 className="mt-2 text-2xl font-bold">
              Save money and reduce waste in your neighborhood.
            </h3>
            <p className="mt-2 text-sm text-emerald-100">
              Join BorrowBox today to start sharing resources with people nearby.
            </p>
          </div>
          <Link
            to="/marketplace"
            className="shrink-0 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-900 shadow-xs transition hover:bg-emerald-50"
          >
            Browse Items Now
          </Link>
        </div>
      </section>
    </div>
  );
}
