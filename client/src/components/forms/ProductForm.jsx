import { useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { Input, Textarea, Select, Button } from '../ui';

/**
 * Reusable product form used for both creating and editing a product.
 * Handles its own field state, client-side validation and an optional image file.
 *
 * Props:
 *  - categories:    [{ _id, name }]  category options
 *  - initialValues: existing product (for edit) — optional
 *  - onSubmit(values): called with validated values; `values.imageFile` is a File|null
 *  - submitting:    boolean loading flag
 *  - submitLabel:   button text
 */
export default function ProductForm({
  categories = [],
  initialValues = {},
  onSubmit,
  submitting = false,
  submitLabel = 'Save Product',
}) {
  const [values, setValues] = useState({
    name: initialValues.name || '',
    price: initialValues.price ?? '',
    stock: initialValues.stock ?? 10,
    location: initialValues.location || '',
    category: initialValues.category?._id || initialValues.category || '',
    description: initialValues.description || '',
    imageFile: null,
    images: initialValues.images || [],
  });
  const [errors, setErrors] = useState({});

  const set = (key, val) => setValues((prev) => ({ ...prev, [key]: val }));

  const validate = () => {
    const e = {};
    if (!values.name.trim()) e.name = 'Product name is required';
    if (values.price === '' || isNaN(Number(values.price)) || Number(values.price) < 0)
      e.price = 'Enter a valid price';
    if (values.stock === '' || isNaN(Number(values.stock)) || Number(values.stock) < 0)
      e.stock = 'Enter a valid stock quantity';
    if (!values.category) e.category = 'Please select a category';
    if (!values.description.trim()) e.description = 'Description is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    onSubmit(values);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Input
        label="Product Name"
        value={values.name}
        onChange={(e) => set('name', e.target.value)}
        error={errors.name}
        placeholder="e.g. Handwoven Cotton Saree"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Price (₹)"
          type="number"
          step="0.01"
          min="0"
          value={values.price}
          onChange={(e) => set('price', e.target.value)}
          error={errors.price}
          placeholder="0"
        />
        <Input
          label="Stock Quantity"
          type="number"
          min="0"
          value={values.stock}
          onChange={(e) => set('stock', e.target.value)}
          error={errors.stock}
        />
      </div>

      <Select
        label="Category"
        value={values.category}
        onChange={(e) => set('category', e.target.value)}
        error={errors.category}
      >
        <option value="">Select a category…</option>
        {categories.map((c) => (
          <option key={c._id} value={c._id}>
            {c.name}
          </option>
        ))}
      </Select>

      <Input
        label="Location"
        value={values.location}
        onChange={(e) => set('location', e.target.value)}
        placeholder="e.g. Jaipur, Rajasthan"
      />

      <Textarea
        label="Description"
        rows={4}
        value={values.description}
        onChange={(e) => set('description', e.target.value)}
        error={errors.description}
        placeholder="Describe the materials, craft and story behind your product…"
      />

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Product Image {initialValues._id && <span className="normal-case text-slate-500">(optional — leave empty to keep current)</span>}
        </label>
        <div className="border-2 border-dashed border-white/10 rounded-xl p-5 text-center bg-white/[0.02]">
          <UploadCloud className="w-7 h-7 text-slate-500 mx-auto mb-2" />
          <input
            type="file"
            accept="image/*"
            onChange={(e) => set('imageFile', e.target.files?.[0] || null)}
            className="text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-purple-500/20 file:text-purple-200 file:text-xs file:font-semibold"
          />
          {values.imageFile && (
            <p className="text-xs text-emerald-400 mt-2 truncate">{values.imageFile.name}</p>
          )}
        </div>
      </div>

      <Button type="submit" loading={submitting} className="w-full" size="lg">
        {submitLabel}
      </Button>
    </form>
  );
}
