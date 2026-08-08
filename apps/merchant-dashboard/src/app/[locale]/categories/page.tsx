'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import {
  Folder,
  Loader2,
  Plus,
  Pencil,
  Trash2,
  AlertCircle,
  X,
  Check,
} from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  type Category,
} from '@/lib/api';

export default function CategoriesPage() {
  const t = useTranslations('Categories');
  const locale = useLocale();
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // New category form
  const [newName, setNewName] = useState('');
  const [newParentId, setNewParentId] = useState('');
  const [creating, setCreating] = useState(false);

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editParentId, setEditParentId] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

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
        const cats = await listCategories();
        if (cancelled) return;
        setCategories(cats);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Failed to load categories',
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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      const cat = await createCategory({
        name: newName,
        parentId: newParentId || undefined,
      });
      setCategories((prev) => [...prev, cat]);
      setNewName('');
      setNewParentId('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create category');
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (cat: Category) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditParentId(cat.parentId ?? '');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName('');
    setEditParentId('');
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    setError(null);
    setSavingEdit(true);
    try {
      const updated = await updateCategory(editingId, {
        name: editName,
        parentId: editParentId || undefined,
      });
      setCategories((prev) =>
        prev.map((c) => (c.id === editingId ? updated : c)),
      );
      cancelEdit();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update category');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(t('deleteConfirm'))) return;
    setDeletingId(id);
    setError(null);
    try {
      await deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete category');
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
      <div className="mx-auto max-w-4xl p-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-on-surface">
            {t('title')}
          </h1>
          <p className="text-sm text-on-surface-variant">{t('subtitle')}</p>
        </div>

        {/* Error banner */}
        {error && (
          <div className="mb-6 flex items-start gap-2 rounded-lg border border-error/30 bg-error-container p-3 text-sm text-on-error-container">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Create form */}
        <form
          onSubmit={handleCreate}
          className="card-dashboard mb-6 flex flex-col gap-3 p-6 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label
              htmlFor="newName"
              className="mb-1.5 block text-sm font-medium text-on-surface"
            >
              {t('newCategory')}
            </label>
            <input
              id="newName"
              type="text"
              required
              minLength={2}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={t('namePlaceholder')}
              className="input-dashboard"
            />
          </div>
          <div className="sm:w-48">
            <label
              htmlFor="newParent"
              className="mb-1.5 block text-sm font-medium text-on-surface"
            >
              {t('parent')}
            </label>
            <select
              id="newParent"
              value={newParentId}
              onChange={(e) => setNewParentId(e.target.value)}
              className="input-dashboard"
            >
              <option value="">{t('noParent')}</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={creating}
            className="btn-dashboard btn-dashboard--primary"
          >
            {creating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Plus className="h-4 w-4" />
                {t('add')}
              </>
            )}
          </button>
        </form>

        {/* Empty state */}
        {categories.length === 0 ? (
          <div className="card-dashboard flex flex-col items-center justify-center p-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-container text-on-surface-variant">
              <Folder className="h-8 w-8" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-on-surface">
              {t('emptyTitle')}
            </h2>
            <p className="mt-1 max-w-sm text-sm text-on-surface-variant">
              {t('emptyDesc')}
            </p>
          </div>
        ) : (
          /* Category list */
          <div className="card-dashboard overflow-hidden">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('colName')}</th>
                  <th>{t('colParent')}</th>
                  <th>{t('colProducts')}</th>
                  <th data-align="end">{t('colActions')}</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    {editingId === cat.id ? (
                      <>
                        <td colSpan={4}>
                          <form
                            onSubmit={handleEdit}
                            className="flex items-center gap-2"
                          >
                            <input
                              type="text"
                              required
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="input-dashboard flex-1"
                            />
                            <select
                              value={editParentId}
                              onChange={(e) => setEditParentId(e.target.value)}
                              className="input-dashboard w-40"
                            >
                              <option value="">{t('noParent')}</option>
                              {categories
                                .filter((c) => c.id !== cat.id)
                                .map((c) => (
                                  <option key={c.id} value={c.id}>
                                    {c.name}
                                  </option>
                                ))}
                            </select>
                            <button
                              type="submit"
                              disabled={savingEdit}
                              className="rounded-lg p-2 text-success transition-colors hover:bg-success/10"
                              title={t('save')}
                            >
                              {savingEdit ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Check className="h-4 w-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={cancelEdit}
                              className="rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-surface-container"
                              title={t('cancel')}
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </form>
                        </td>
                      </>
                    ) : (
                      <>
                        <td>
                          <div className="flex items-center gap-2">
                            <Folder className="h-4 w-4 text-tertiary" />
                            <span className="font-medium text-on-surface">
                              {cat.name}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className="text-sm text-on-surface-variant">
                            {cat.parentId
                              ? categories.find((c) => c.id === cat.parentId)
                                  ?.name ?? '—'
                              : '—'}
                          </span>
                        </td>
                        <td>
                          <span className="text-sm text-on-surface-variant">
                            {cat._count?.products ?? 0}
                          </span>
                        </td>
                        <td data-align="end">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => startEdit(cat)}
                              className="rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
                              title={t('edit')}
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(cat.id)}
                              disabled={deletingId === cat.id}
                              className="rounded-lg p-2 text-on-surface-variant transition-colors hover:bg-error-container hover:text-error"
                              title={t('delete')}
                            >
                              {deletingId === cat.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </td>
                      </>
                    )}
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
