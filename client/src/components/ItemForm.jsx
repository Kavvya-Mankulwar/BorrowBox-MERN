import { useState } from 'react';
import {
  AVAILABILITY_STATUSES,
  ITEM_CATEGORIES,
  ITEM_CONDITIONS,
} from '../utils/constants';

export default function ItemForm({
  initialValues = {},
  onSubmit,
  submitLabel = 'Save Item',
  submitting = false,
}) {
  const [form, setForm] = useState({
    title: initialValues.title || '',
    description: initialValues.description || '',
    category: initialValues.category || ITEM_CATEGORIES[0],
    image: initialValues.image || '',
    condition: initialValues.condition || 'Good',
    location: initialValues.location || '',
    availabilityStatus: initialValues.availabilityStatus || 'Available',
    borrowingInstructions: initialValues.borrowingInstructions || '',
  });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-slate-700">Item Name</label>
        <input
          type="text"
          name="title"
          required
          minLength={2}
          maxLength={120}
          value={form.title}
          onChange={handleChange}
          placeholder="e.g., Canon EOS R50 Mirrorless Camera"
          className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-700">Category</label>
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          >
            {ITEM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Condition</label>
          <select
            name="condition"
            value={form.condition}
            onChange={handleChange}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          >
            {ITEM_CONDITIONS.map((cond) => (
              <option key={cond} value={cond}>
                {cond}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-700">Location</label>
          <input
            type="text"
            name="location"
            required
            value={form.location}
            onChange={handleChange}
            placeholder="City or neighborhood"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">
            Availability Status
          </label>
          <select
            name="availabilityStatus"
            value={form.availabilityStatus}
            onChange={handleChange}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          >
            {AVAILABILITY_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">
          Image URL <span className="text-slate-400">(optional)</span>
        </label>
        <input
          type="url"
          name="image"
          value={form.image}
          onChange={handleChange}
          placeholder="https://example.com/item-photo.jpg"
          className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">Description</label>
        <textarea
          name="description"
          required
          minLength={5}
          rows={4}
          value={form.description}
          onChange={handleChange}
          placeholder="Describe the item, included accessories, and any important details..."
          className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">
          Borrowing Instructions <span className="text-slate-400">(optional)</span>
        </label>
        <textarea
          name="borrowingInstructions"
          rows={3}
          value={form.borrowingInstructions}
          onChange={handleChange}
          placeholder="Pickup timings, care instructions, or deposit expectations..."
          className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800 disabled:opacity-50"
      >
        {submitting ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}
