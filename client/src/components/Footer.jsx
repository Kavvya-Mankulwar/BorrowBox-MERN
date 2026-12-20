import { Box } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Box className="h-4 w-4 text-emerald-700" />
          <span className="font-semibold text-slate-900">BorrowBox</span>
          <span>— Why Buy When You Can Borrow?</span>
        </div>
        <div className="flex items-center gap-6 text-sm text-slate-500">
          <Link to="/marketplace" className="hover:text-slate-900">
            Marketplace
          </Link>
          <Link to="/dashboard" className="hover:text-slate-900">
            Dashboard
          </Link>
          <span>© {new Date().getFullYear()} BorrowBox</span>
        </div>
      </div>
    </footer>
  );
}
