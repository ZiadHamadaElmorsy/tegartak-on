'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { useCart } from '@/lib/cart-context';

interface CheckoutFormProps {
  slug: string;
  locale: string;
  /** Pre-filled from the logged-in customer's session (may be empty). */
  customerName: string;
}

/**
 * Checkout form (client component).
 *
 * Reads the cart (client-side localStorage) and renders the PRD 6.4 "basic
 * checkout" form: name, phone, address, city, notes (optional). Shows an order
 * summary (items + quantities + prices + subtotal — no shipping yet, that's an
 * open PRD question). On submit it POSTs to `/api/checkout`, then on success
 * clears the cart and redirects to the order-confirmation page.
 */
export default function CheckoutForm({ slug, locale, customerName }: CheckoutFormProps) {
  const t = useTranslations('Storefront');
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();

  const [name, setName] = useState(customerName);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const formatPrice = (value: number) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'USD',
    }).format(value);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError(t('nameRequired'));
      return;
    }
    if (!phone.trim()) {
      setError(t('phoneRequired'));
      return;
    }
    if (!address.trim()) {
      setError(t('addressRequired'));
      return;
    }
    if (!city.trim()) {
      setError(t('cityRequired'));
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeId: slug,
          name: name.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          notes: notes.trim() || undefined,
          items: items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId ?? null,
            productName: item.name,
            productPrice: item.price,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        // If the session expired server-side, send the customer back to login.
        if (res.status === 401) {
          router.push(`/${locale}/${slug}/account/login?redirect=/checkout`);
          return;
        }
        setError(data.message || t('checkoutFailed'));
        return;
      }

      // Success — clear the cart and go to the confirmation page.
      clearCart();
      router.push(`/${locale}/${slug}/order-confirmation/${data.orderNumber}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('checkoutFailed'));
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'h-12 w-full rounded-[16px] border border-[#e5e0d8] bg-[#f1ede7] px-4 text-sm text-[#1a1a1a] outline-none transition-colors placeholder:text-[#8a857c] focus:border-[#2456e6]';

  return (
    <main className="flex min-h-screen flex-col">
      {/* Storefront glassmorphism navigation */}
      <nav className="glass-nav z-10 flex items-center justify-between py-4">
        <div className="flex items-center gap-2">
          <span className="inline-block h-8 w-8 rounded-xl bg-[#1a1a1a]" />
          <Link href={`/${locale}/${slug}`} className="label-sm hover:opacity-60">
            {t('storeName')}
          </Link>
        </div>
        <div className="flex items-center gap-5">
          <Link
            href={`/${locale}/${slug}/account/orders`}
            className="label-sm hover:opacity-60"
          >
            {t('myOrders')}
          </Link>
          <button type="button" className="label-sm hover:opacity-60">
            {t('cart')}
          </button>
        </div>
      </nav>

      <div className="mx-auto w-full max-w-5xl py-12 lg:py-16">
        <div className="mb-8">
          <span className="label-sm text-[#2456e6]">{t('checkout')}</span>
          <h1 className="headline-md">{t('checkoutTitle')}</h1>
          <p className="mt-1 text-sm text-[#5a5a55]">{t('checkoutSubtitle')}</p>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-[1.5rem] bg-[#ffffff] p-12 text-center shadow-[0_2px_8px_rgba(9,20,38,0.08)]">
            <span className="text-4xl">🛒</span>
            <h3 className="headline-md">{t('emptyCart')}</h3>
            <Link
              href={`/${locale}/${slug}/products`}
              className="btn-storefront btn-storefront--accent mt-2"
            >
              {t('continueShopping')}
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
            {/* Form */}
            <div className="rounded-[1.5rem] bg-[#ffffff] p-8 shadow-[0_2px_8px_rgba(9,20,38,0.08)]">
              {error && (
                <div className="mb-6 rounded-lg border border-[#d64545]/30 bg-[#fdecec] p-3 text-sm text-[#b3261e]">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="name"
                    className="mb-1.5 block text-sm font-medium text-[#1a1a1a]"
                  >
                    {t('name')}
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('namePlaceholder')}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-1.5 block text-sm font-medium text-[#1a1a1a]"
                  >
                    {t('phone')}
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+20 100 000 0000"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="address"
                    className="mb-1.5 block text-sm font-medium text-[#1a1a1a]"
                  >
                    {t('address')}
                  </label>
                  <input
                    id="address"
                    type="text"
                    required
                    autoComplete="street-address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t('addressPlaceholder')}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="city"
                    className="mb-1.5 block text-sm font-medium text-[#1a1a1a]"
                  >
                    {t('city')}
                  </label>
                  <input
                    id="city"
                    type="text"
                    required
                    autoComplete="address-level2"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={t('cityPlaceholder')}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="notes"
                    className="mb-1.5 block text-sm font-medium text-[#1a1a1a]"
                  >
                    {t('notes')}
                  </label>
                  <textarea
                    id="notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={t('notesPlaceholder')}
                    className="w-full rounded-[16px] border border-[#e5e0d8] bg-[#f1ede7] px-4 py-3 text-sm text-[#1a1a1a] outline-none transition-colors placeholder:text-[#8a857c] focus:border-[#2456e6]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-storefront btn-storefront--accent w-full"
                >
                  {loading ? t('loading') : t('placeOrder')}
                </button>
              </form>
            </div>

            {/* Order summary */}
            <div className="h-fit rounded-[1.5rem] bg-[#ffffff] p-6 shadow-[0_2px_8px_rgba(9,20,38,0.08)]">
              <h2 className="headline-md mb-4">{t('orderSummary')}</h2>
              <div className="flex flex-col gap-4">
                {items.map((item) => (
                  <div key={`${item.productId}-${item.variantId ?? 'default'}`} className="flex gap-3">
                    <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-[#f1ede7]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-sm font-medium text-[#1a1a1a]">
                        {item.name}
                      </span>
                      {item.variantId && (
                        <span className="text-xs text-[#5a5a55]">
                          {t('variantLabel')}: {item.variantName}
                        </span>
                      )}
                      <span className="text-xs text-[#5a5a55]">
                        {item.quantity} × {formatPrice(item.price)}
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-[#1a1a1a]">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 border-t border-[#e5e0d8] pt-4">
                <div className="flex items-center justify-between">
                  <span className="label-sm text-[#5a5a55]">{t('subtotal')}</span>
                  <span className="text-lg font-semibold text-[#1a1a1a]">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#8a857c]">{t('shippingNote')}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
