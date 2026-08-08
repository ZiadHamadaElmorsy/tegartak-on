'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import {
  Package,
  Loader2,
  Plus,
  Pencil,
  Trash2,
  AlertCircle,
  ImageOff,
} from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { listProducts, deleteProduct, type Product } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';

export default function ProductsPage() {
  const t = useTranslations('Products');
  const locale = useLocale();
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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
        const items = await listProducts();
        if (cancelled) return;
        setProducts(items);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Failed to load products',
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
  }, [locale, router]);

  const handleDelete = async (id: string) => {
    if (!window.confirm(t('deleteConfirm'))) return;
    setDeletingId(id);
    setError(null);
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete product');
    } finally {
      setDeletingId(null);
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
      <div className="mx-auto max-w-6xl p-6">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-on-surface">
              {t('title')}
            </h1>
            <p className="text-sm text-on-surface-variant">{t('subtitle')}</p>
          </div>
          <Link
            href={`/${locale}/products/new`}
            className="btn-dashboard btn-dashboard--primary"
          >
            <Plus className="h-4 w-4" />
            {t('addProduct')}
          </Link>
        </div>

        {/* Error banner */}
        {error && (
          <div className="mb-6 flex items-start gap-2 rounded-lg border border-error/30 bg-error-container p-3 text-sm text-on-error-container">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Empty state */}
        {products.length === 0 ? (
          <div className="card-dashboard flex flex-col items-center justify-center p-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-container text-on-surface-variant">
              <Package className="h-8 w-8" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-on-surface">
              {t('emptyTitle')}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-on-surface-variant">
              {t('emptyDesc')}
            </p>
            <Link
              href={`/${locale}/products/new`}
              className="btn-dashboard btn-dashboard--primary mt-6"
            >
              <Plus className="h-4 w-4" />
              {t('addProduct')}
            </Link>
          </div>
        ) : (
          /* Product table */
          <div className="card-dashboard overflow-hidden">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('colProduct')}</th>
                  <th>{t('colCategory')}</th>
                  <th>{t('colPrice')}</th>
                  <th>{t('colStatus')}</th>
                  <th data-align="end">{t('colActions')}</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        {product.coverImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.coverImage}
                            alt={product.name}
                            className="h-10 w-10 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container text-on-surface-variant">
                            <ImageOff className="h-5 w-5" />
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-on-surface">
                            {product.name}
                          </p>
                          <p className="text-xs text-on-surface-variant">
                            {product.description
                              ? product.description.slice(0, 40)
                              : '—'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="text-sm text-on-surface-variant">
                        {product.category?.name ?? '—'}
                      </span>
                    </td>
                    <td>
                      <span className="font-medium text-on-surface">
                        {formatCurrency(product.price, 'USD', locale)}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`pill ${
                          product.availability === 'IN_STOCK'
                            ? 'pill--success'
                            : 'pill--warning'
                        }`}
                      >
                        {product.availability === 'IN_STOCK'
                          ? t('inStock')
                          : t('outOfStock')}
                      </span>
                    </td>
                    <td data-align="end">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/${locale}/products/${product.id}/edit`}
                          className="rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
                          title={t('edit')}
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(product.id)}
                          disabled={deletingId === product.id}
                          className="rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-error-container hover:text-error"
                          title={t('delete')}
                        >
                          {deletingId === product.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
