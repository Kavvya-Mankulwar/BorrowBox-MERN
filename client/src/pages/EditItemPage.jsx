import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Edit3 } from 'lucide-react';
import { itemAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ItemForm from '../components/ItemForm';
import LoadingSpinner from '../components/LoadingSpinner';

export default function EditItemPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const { data } = await itemAPI.getById(id);
        const fetched = data.data.item;
        if (user && fetched.owner?._id !== user._id) {
          toast.error('You are not authorized to edit this item.');
          navigate('/my-listings');
          return;
        }
        setItem(fetched);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Item not found.');
        navigate('/my-listings');
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id, user, navigate]);

  const handleUpdate = async (formData) => {
    setSubmitting(true);
    try {
      await itemAPI.update(id, formData);
      toast.success('Item updated successfully!');
      navigate('/my-listings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update item.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading item..." />;
  if (!item) return null;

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
            <Edit3 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Edit Item</h1>
            <p className="text-sm text-slate-500">Update details or availability status.</p>
          </div>
        </div>

        <div className="mt-6">
          <ItemForm
            initialValues={item}
            onSubmit={handleUpdate}
            submitLabel="Save Changes"
            submitting={submitting}
          />
        </div>
      </div>
    </div>
  );
}
