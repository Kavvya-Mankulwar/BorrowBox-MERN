import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, PlusCircle } from 'lucide-react';
import { itemAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ItemForm from '../components/ItemForm';

export default function AddItemPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (formData) => {
    setSubmitting(true);
    try {
      const { data } = await itemAPI.create(formData);
      toast.success('Item listed successfully!');
      navigate(`/items/${data.data.item._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create item.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <Link
        to="/my-listings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Listings
      </Link>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <PlusCircle className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">List a New Item</h1>
            <p className="text-sm text-slate-500">
              Share an item you rarely use with people nearby.
            </p>
          </div>
        </div>

        <div className="mt-6">
          <ItemForm
            initialValues={{ location: user?.location || '' }}
            onSubmit={handleCreate}
            submitLabel="Publish Listing"
            submitting={submitting}
          />
        </div>
      </div>
    </div>
  );
}
