export const ITEM_CATEGORIES = [
  'Cameras & Photography',
  'Books & Media',
  'Sports & Outdoors',
  'Tools & Hardware',
  'Travel & Luggage',
  'Electronics & Gadgets',
  'Home & Kitchen',
  'Other',
];

export const ITEM_CONDITIONS = ['New', 'Good', 'Fair'];

export const AVAILABILITY_STATUSES = ['Available', 'Unavailable'];

export const STATUS_BADGE_STYLES = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Approved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Active: 'bg-sky-100 text-sky-800 border-sky-200',
  Returned: 'bg-slate-200 text-slate-700 border-slate-300',
  Rejected: 'bg-rose-100 text-rose-800 border-rose-200',
  Cancelled: 'bg-slate-100 text-slate-500 border-slate-200',
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const DEFAULT_ITEM_IMAGE =
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80';
