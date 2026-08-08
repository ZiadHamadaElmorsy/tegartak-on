import { getAccessToken } from './auth';

const apiUrl = process.env.NEXT_PUBLIC_API_URL!;

/**
 * Generic authenticated fetch helper for the Admin API.
 * Attaches the Bearer token from the local session.
 */
export async function apiFetch<T = any>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAccessToken();
  if (!token) {
    throw new Error('Not authenticated');
  }

  const res = await fetch(`${apiUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers ?? {}),
    },
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const message =
      (data && (data.message || data.error)) || 'Request failed';
    throw new Error(Array.isArray(message) ? message.join(', ') : message);
  }

  return data as T;
}

// --- Store API ---

export interface Store {
  id: string;
  merchantId: string;
  name: string;
  slug: string;
  logo: string | null;
  favicon: string | null;
  brandColors: { primary?: string; secondary?: string } | null;
  defaultLanguage: string;
  subdomain: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    products: number;
    orders: number;
    categories: number;
    customers: number;
  };
}

export async function getMyStore(): Promise<Store> {
  const data = await apiFetch<{ store: Store }>('/stores/me');
  return data.store;
}

export async function createStore(dto: {
  name: string;
  defaultLanguage: string;
}): Promise<Store> {
  const data = await apiFetch<{ store: Store }>('/stores', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
  return data.store;
}

export async function updateStore(dto: {
  name?: string;
  logo?: string;
  favicon?: string;
  brandColors?: { primary?: string; secondary?: string };
  defaultLanguage?: string;
}): Promise<Store> {
  const data = await apiFetch<{ store: Store }>('/stores/me', {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
  return data.store;
}

// --- Product API ---

export interface Product {
  id: string;
  storeId: string;
  name: string;
  description: string | null;
  price: number;
  categoryId: string | null;
  coverImage: string;
  images: string[] | null;
  availability: 'IN_STOCK' | 'OUT_OF_STOCK';
  createdAt: string;
  updatedAt: string;
  category?: Category | null;
}

export async function listProducts(): Promise<Product[]> {
  const data = await apiFetch<{ products: Product[] }>('/products');
  return data.products;
}

export async function getProduct(id: string): Promise<Product> {
  const data = await apiFetch<{ product: Product }>(`/products/${id}`);
  return data.product;
}

export async function createProduct(dto: {
  name: string;
  description?: string;
  price: number;
  categoryId?: string;
  images?: string[];
  availability?: 'IN_STOCK' | 'OUT_OF_STOCK';
}): Promise<Product> {
  const data = await apiFetch<{ product: Product }>('/products', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
  return data.product;
}

export async function updateProduct(
  id: string,
  dto: Partial<{
    name: string;
    description: string;
    price: number;
    categoryId: string;
    images: string[];
    availability: 'IN_STOCK' | 'OUT_OF_STOCK';
  }>,
): Promise<Product> {
  const data = await apiFetch<{ product: Product }>(`/products/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
  return data.product;
}

export async function deleteProduct(id: string): Promise<void> {
  await apiFetch(`/products/${id}`, { method: 'DELETE' });
}

// --- Category API ---

export interface Category {
  id: string;
  storeId: string;
  name: string;
  slug: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { products: number };
  childs?: Category[];
}

export async function listCategories(): Promise<Category[]> {
  const data = await apiFetch<{ categories: Category[] }>('/categories');
  return data.categories;
}

export async function createCategory(dto: {
  name: string;
  parentId?: string;
}): Promise<Category> {
  const data = await apiFetch<{ category: Category }>('/categories', {
    method: 'POST',
    body: JSON.stringify(dto),
  });
  return data.category;
}

export async function updateCategory(
  id: string,
  dto: Partial<{ name: string; parentId: string }>,
): Promise<Category> {
  const data = await apiFetch<{ category: Category }>(`/categories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(dto),
  });
  return data.category;
}

export async function deleteCategory(id: string): Promise<void> {
  await apiFetch(`/categories/${id}`, { method: 'DELETE' });
}
