'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import {
  Loader2,
  AlertCircle,
  Save,
  ArrowLeft,
  Plus,
  X,
  Image as ImageIcon,
} from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import {
  getProduct,
  updateProduct,
  listCategories,
  type Category,
} from '@/lib/api';

export default function EditProductPage() {
  const t = useTranslations('ProductForm');
  const locale = useLocale();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const productId = params.id;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [availability, setAvailability] = useState<'IN_STOCK' | 'OUT_OF_STOCK'>(
    'IN_STOCK',
  );
  const [images, setImages] = useState<string[]>(['']);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const user = await getCurrentUser();
      if (cancelled) return;
      if (!user) {
        router.replace(`/${locale}/auth/login`);
        return;
      }

      try {
        const [product, cats] = await Promise.all([
          getProduct(productId),
          listCategories(),
        ]);
        if (cancelled) return;
        setName(product.name);
        setDescription(product.description ?? '');
        setPrice(String(product.price));
        setCategoryId(product.categoryId ?? '');
        setAvailability(product.availability);
        setImages(
          product.images && product.images.length > 0
            ? product.images
            : [''],
        );
        setCategories(cats);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Failed to load product',
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [locale, router, productId]);

  const handleImageChange = (index: number, value: string) => {
    setImages((prev) => prev.map((img, i) => (i === index ? value : img)));
  };

  const addImageField = () => {
    setImages((prev) => [...prev, '']);
  };

  const removeImageField = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      setError(t('invalidPrice'));
      setSaving(false);
      return;
    }

    const validImages = images.filter((img) => img.trim() !== '');

    try {
      await updateProduct(productId, {
        name,
        description: description || undefined,
        price: parsedPrice,
        categoryId: categoryId || undefined,
        images: validImages.length > 0 ? validImages : undefined,
        availability,
      });
      router.push(`/${locale}/products`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update product');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="merchant flex min-h-screen items-center justify-center bg-surface">
        <Loader2 className="h-8 w-8 animate-spin text-tertiary" />
      </main>
    );
  }

  return (
    <main className="merchant min-h-screen bg-surface">
      <div className="mx-auto max-w-3xl p-6">
        {/* Header */}
        <div className="mb-6 flex items-center gap-4">
          <Link
            href={`/${locale}/products`}
            className="rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-on-surface">
              {t('editTitle')}
            </h1>
            <p className="text-sm text-on-surface-variant">{t('subtitle')}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Error banner */}
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-error/30 bg-error-container p-3 text-sm text-on-error-container">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Basic info */}
          <section className="card-dashboard p-6">
            <h2 className="mb-4 text-base font-semibold text-on-surface">
              {t('basicInfo')}
            </h2>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="name"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  {t('name')} *
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('namePlaceholder')}
                  className="input-dashboard"
                />
              </div>
              <div>
                <label
                  htmlFor="description"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  {t('description')}
                </label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t('descriptionPlaceholder')}
                  rows={4}
                  className="input-dashboard h-auto min-h-[100px] resize-y py-2"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="price"
                    className="mb-1.5 block text-sm font-medium text-on-surface"
                  >
                    {t('price')} *
                  </label>
                  <input
                    id="price"
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="0.00"
                    className="input-dashboard"
                  />
                </div>
                <div>
                  <label
                    htmlFor="category"
                    className="mb-1.5 block text-sm font-medium text-on-surface"
                  >
                    {t('category')}
                  </label>
                  <select
                    id="category"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="input-dashboard"
                  >
                    <option value="">{t('noCategory')}</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label
                  htmlFor="availability"
                  className="mb-1.5 block text-sm font-medium text-on-surface"
                >
                  {t('availability')}
                </label>
                <select
                  id="availability"
                  value={availability}
                  onChange={(e) =>
                    setAvailability(
                      e.target.value as 'IN_STOCK' | 'OUT_OF_STOCK',
                    )
                  }
                  className="input-dashboard"
                >
                  <option value="IN_STOCK">{t('inStock')}</option>
                  <option value="OUT_OF_STOCK">{t('outOfStock')}</option>
                </select>
              </div>
            </div>
          </section>

          {/* Images */}
          <section className="card-dashboard p-6">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-on-surface">
              <ImageIcon className="h-5 w-5 text-tertiary" />
              {t('images')}
            </h2>
            <div className="space-y-3">
              {images.map((img, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="url"
                    value={img}
                    onChange={(e) => handleImageChange(index, e.target.value)}
                    placeholder={`${t('imageUrl')} ${index + 1}`}
                    className="input-dashboard"
                  />
                  {images.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeImageField(index)}
                      className="rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-error-container hover:text-error"
                      title={t('removeImage')}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addImageField}
                className="btn-dashboard btn-dashboard--secondary"
              >
                <Plus className="h-4 w-4" />
                {t('addImage')}
              </button>
              <p className="text-xs text-on-surface-variant">
                {t('imagesHint')}
              </p>
            </div>
          </section>

          {/* Save */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="btn-dashboard btn-dashboard--primary"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {t('save')}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
