import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { PRODUCT_CATEGORIES } from '../../data/mockProducts';
import { createProductImageDataUri } from '../../assets/visuals';

const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Product name must be at least 2 characters')
    .max(100, 'Product name is too long'),
  category: z.enum([
    'Electronics',
    'Audio',
    'Wearables',
    'Accessories',
    'Software',
    'Workspace',
  ]),
  brand: z.string().trim().min(2, 'Brand name is required'),
  price: z.coerce
    .number({ invalid_type_error: 'Price must be a valid number' })
    .positive('Price must be greater than $0'),
  stock: z.coerce
    .number({ invalid_type_error: 'Stock must be a valid number' })
    .int('Stock must be a whole number')
    .min(0, 'Stock cannot be negative'),
  image: z.string().trim().optional(),
  description: z.string().trim().max(400, 'Description is too long').optional(),
});

export function ProductForm({
  initialData = null,
  onSubmit,
  onCancel,
  submitting = false,
}) {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: initialData?.name || '',
      category: initialData?.category || 'Electronics',
      brand: initialData?.brand || '',
      price: initialData?.price ?? 199,
      stock: initialData?.stock ?? 25,
      image: initialData?.image || '',
      description: initialData?.description || '',
    },
  });

  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
    reset({
      name: initialData?.name || '',
      category: initialData?.category || 'Electronics',
      brand: initialData?.brand || '',
      price: initialData?.price ?? 199,
      stock: initialData?.stock ?? 25,
      image: initialData?.image || '',
      description: initialData?.description || '',
    });
  }, [initialData, reset]);

  const watchedName = watch('name');
  const watchedCategory = watch('category');
  const watchedImage = watch('image');

  const previewSrc =
    watchedImage && !imgError
      ? watchedImage
      : createProductImageDataUri(watchedName || 'Product', watchedCategory, 0);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="flex items-center gap-4 rounded-[var(--radius-lg)] border border-border bg-bg-subtle/50 p-3">
        <img
          src={previewSrc}
          alt={watchedName || 'Product preview'}
          onError={() => setImgError(true)}
          className="h-16 w-16 shrink-0 rounded-[var(--radius-md)] border border-border object-cover bg-bg-surface"
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-text-primary">
            Product Image Preview
          </p>
          <p className="mt-0.5 text-[11px] text-text-secondary">
            Paste a custom image URL below or leave blank to use an auto-generated{' '}
            {watchedCategory} vector visual.
          </p>
        </div>
      </div>

      <Input
        label="Product Name"
        placeholder="e.g. Nexus Studio Display 32"
        error={errors.name?.message}
        {...register('name')}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Category"
          options={PRODUCT_CATEGORIES}
          error={errors.category?.message}
          {...register('category')}
        />
        <Input
          label="Brand"
          placeholder="e.g. Apple, Sony, Nexus"
          error={errors.brand?.message}
          {...register('brand')}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Price (USD)"
          type="number"
          step="0.01"
          min="0.01"
          error={errors.price?.message}
          {...register('price')}
        />
        <Input
          label="Stock Quantity"
          type="number"
          step="1"
          min="0"
          error={errors.stock?.message}
          {...register('stock')}
        />
      </div>

      <Input
        label="Image URL (Optional)"
        placeholder="https://... (leave blank for vector asset)"
        error={errors.image?.message}
        {...register('image', {
          onChange: () => setImgError(false),
        })}
      />

      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-text-secondary">
          Description
        </label>
        <textarea
          rows={3}
          placeholder="Brief product specifications and enterprise positioning..."
          className="w-full rounded-[var(--radius-md)] border border-border bg-bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
          {...register('description')}
        />
        {errors.description?.message ? (
          <p className="text-xs text-error">{errors.description.message}</p>
        ) : null}
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
        <Button variant="outline" size="sm" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="sm" loading={submitting}>
          {initialData ? 'Save Product' : 'Add Product'}
        </Button>
      </div>
    </form>
  );
}
