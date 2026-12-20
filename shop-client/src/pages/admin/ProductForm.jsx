import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, Loader2 } from 'lucide-react';
import { apiRequest } from '../../api';
import AdminLayout from '../../components/AdminLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

export default function ProductForm() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [description, setDescription] = useState('');
  const [currentImageUrl, setCurrentImageUrl] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');

  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const loadForm = async () => {
      setLoading(true);
      setApiError('');
      try {
        const catData = await apiRequest('/categories/list.php', { auth: false });
        if (!active) return;
        const catList = catData.categories || [];
        setCategories(catList);

        if (isEditing) {
          const prodData = await apiRequest(`/products/get.php?id=${encodeURIComponent(id)}`);
          if (!active) return;
          const p = prodData.product;
          setName(p.name);
          setCategoryId(String(p.category_id));
          setPrice(String(p.price));
          setStock(String(p.stock));
          setDescription(p.description);
          setCurrentImageUrl(p.image_url || '');
        } else if (catList.length > 0) {
          setCategoryId(String(catList[0].id));
        }
      } catch (err) {
        if (active) setApiError(err.message || 'Failed to load form data.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadForm();
    return () => {
      active = false;
    };
  }, [id, isEditing]);

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl('');
      return;
    }
    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImageFile(null);
      return;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      setFieldErrors((prev) => ({
        ...prev,
        image: 'Only JPG, PNG, and WEBP images are allowed.',
      }));
      e.target.value = '';
      setImageFile(null);
      return;
    }
    if (file.size > MAX_BYTES) {
      setFieldErrors((prev) => ({
        ...prev,
        image: 'Image size must be 2 MB or smaller.',
      }));
      e.target.value = '';
      setImageFile(null);
      return;
    }
    setFieldErrors((prev) => ({ ...prev, image: undefined }));
    setImageFile(file);
  };

  const validate = () => {
    const errs = {};
    if (name.trim().length < 2) errs.name = 'Enter a product name (at least 2 characters).';
    if (!categoryId) errs.categoryId = 'Select a category.';
    if (!price || Number.isNaN(Number(price)) || Number(price) <= 0) {
      errs.price = 'Enter a valid price greater than 0.';
    }
    if (
      stock === '' ||
      Number.isNaN(Number(stock)) ||
      !Number.isInteger(Number(stock)) ||
      Number(stock) < 0
    ) {
      errs.stock = 'Enter a valid non-negative whole number for stock.';
    }
    if (description.trim().length < 5) {
      errs.description = 'Enter a description (at least 5 characters).';
    }
    if (!isEditing && !imageFile) {
      errs.image = 'Please upload a product image (JPG, PNG, or WEBP, max 2 MB).';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    const formData = new FormData();
    if (isEditing) formData.append('id', id);
    formData.append('name', name.trim());
    formData.append('category_id', categoryId);
    formData.append('price', price);
    formData.append('stock', stock);
    formData.append('description', description.trim());
    if (imageFile) {
      formData.append('image', imageFile);
    }

    setSubmitting(true);
    try {
      await apiRequest(isEditing ? '/products/update.php' : '/products/create.php', {
        method: 'POST',
        body: formData,
      });
      navigate('/admin/products');
    } catch (err) {
      setApiError(err.message || 'Failed to save product.');
    } finally {
      setSubmitting(false);
    }
  };

  const displayedImage = previewUrl || currentImageUrl;

  return (
    <AdminLayout
      title={isEditing ? 'Edit Product' : 'Add Product'}
      subtitle={
        isEditing
          ? 'Update product details or replace its image.'
          : 'Create a new product listing for your storefront.'
      }
      actions={
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading product form..." />
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid gap-6 lg:grid-cols-3 lg:items-start"
        >
          <div className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-6 lg:col-span-2">
            <ErrorBanner message={apiError} />

            <div>
              <label htmlFor="prod-name" className="block text-xs font-semibold text-zinc-700">
                Product name
              </label>
              <input
                id="prod-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Wireless Noise-Canceling Headphones"
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-stone-50 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
              />
              {fieldErrors.name && (
                <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.name}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="prod-category" className="block text-xs font-semibold text-zinc-700">
                  Category
                </label>
                <select
                  id="prod-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-stone-50 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {fieldErrors.categoryId && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {fieldErrors.categoryId}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="prod-price" className="block text-xs font-semibold text-zinc-700">
                  Price (USD)
                </label>
                <input
                  id="prod-price"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="49.99"
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-stone-50 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
                />
                {fieldErrors.price && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.price}</p>
                )}
              </div>

              <div>
                <label htmlFor="prod-stock" className="block text-xs font-semibold text-zinc-700">
                  Stock quantity
                </label>
                <input
                  id="prod-stock"
                  type="number"
                  step="1"
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="25"
                  className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-stone-50 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
                />
                {fieldErrors.stock && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.stock}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="prod-desc" className="block text-xs font-semibold text-zinc-700">
                Description
              </label>
              <textarea
                id="prod-desc"
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write a clear, helpful description highlighting materials, dimensions, and key features."
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-stone-50 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
              />
              {fieldErrors.description && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {fieldErrors.description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-zinc-100 pt-4">
              <Link
                to="/admin/products"
                className="rounded-full border border-zinc-200 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting
                  ? 'Saving...'
                  : isEditing
                    ? 'Save Changes'
                    : 'Create Product'}
              </button>
            </div>
          </div>

          {/* Image upload panel */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-6">
            <h2 className="font-display text-sm font-bold text-zinc-900">
              Product Image
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              JPG, PNG, or WEBP. Maximum file size 2 MB.
            </p>

            <div className="mt-4 overflow-hidden rounded-2xl border border-dashed border-zinc-300 bg-stone-50">
              {displayedImage ? (
                <img
                  src={displayedImage}
                  alt={name || 'Product preview'}
                  className="aspect-square w-full object-cover"
                />
              ) : (
                <div className="flex aspect-square flex-col items-center justify-center gap-2 p-6 text-center text-zinc-400">
                  <ImagePlus className="h-8 w-8" strokeWidth={1.5} />
                  <p className="text-xs font-medium">No image selected</p>
                </div>
              )}
            </div>

            <label
              htmlFor="prod-image"
              className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50"
            >
              <ImagePlus className="h-4 w-4" />
              {isEditing ? 'Replace Image' : 'Choose Image'}
              <input
                id="prod-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="sr-only"
              />
            </label>

            {imageFile && (
              <p className="mt-2 truncate text-xs text-zinc-500">
                Selected: {imageFile.name}
              </p>
            )}
            {fieldErrors.image && (
              <p className="mt-2 text-xs font-medium text-rose-600">{fieldErrors.image}</p>
            )}
          </div>
        </form>
      )}
    </AdminLayout>
  );
}
