import { Link } from 'react-router-dom';
import { MapPin, Tag, User } from 'lucide-react';
import { DEFAULT_ITEM_IMAGE } from '../utils/constants';

export default function ItemCard({ item }) {
  const isAvailable = item.availabilityStatus === 'Available';

  return (
    <Link
      to={`/items/${item._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        <img
          src={item.image || DEFAULT_ITEM_IMAGE}
          alt={item.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          onError={(e) => {
            e.currentTarget.src = DEFAULT_ITEM_IMAGE;
          }}
        />
        <span
          className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-xs font-semibold shadow-xs ${
            isAvailable
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-slate-800/85 text-white'
          }`}
        >
          {item.availabilityStatus}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-emerald-700">
          <span className="inline-flex items-center gap-1 truncate">
            <Tag className="h-3.5 w-3.5 shrink-0" />
            {item.category}
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-600">
            {item.condition}
          </span>
        </div>

        <h3 className="mt-2 line-clamp-1 text-base font-semibold text-slate-900 group-hover:text-emerald-800">
          {item.title}
        </h3>
        <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-500">
          {item.description}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            {item.location}
          </span>
          {item.owner?.name && (
            <span className="inline-flex items-center gap-1 truncate">
              <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              {item.owner.name}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
