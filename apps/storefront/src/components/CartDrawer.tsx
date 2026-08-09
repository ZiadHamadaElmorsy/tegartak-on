'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useCart } from '@/lib/cart-context';

interface CartDrawerProps {
  slug: string;
}

/**
 * Sliding cart drawer (panel) that slides in from the inline-end side.
 *
 * Uses `inset-inline-end` (logical property) so it mirrors correctly in RTL.
 * Shows each cart line with a thumbnail, name, selected variant, price, a
 * quantity stepper (+/-), and a remove button. The subtotal and a Checkout
 * link (placeholder) sit at the bottom. When the cart is empty it shows a
 * simple message + "Continue Shopping" link to the products page.
 */
export default function CartDrawer({ slug }: CartDrawerProps) {
  const t = useTranslations('Storefront');
  const locale = useLocale();
  const { items, subtotal, itemCount, isOpen, closeCart, removeItem, updateQuantity } =
    useCart();

  const formatPrice = (value: number) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'USD',
    }).format(value);

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={closeCart}
        aria-hidden="true"
        className={`cart-drawer__backdrop ${isOpen ? 'cart-drawer__backdrop--open' : ''}`}
      />

      {/* Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t('cart')}
        className={`cart-drawer ${isOpen ? 'cart-drawer--open' : ''}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e5e0d8] px-6 py-5">
          <h2 className="headline-md">
            {t('cart')}
            {itemCount > 0 && (
              <span className="ml-2 text-sm font-normal text-[#5a5a55]">
                ({itemCount} {t('items')})
              </span>
            )}
          </h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label={t('closeCart')}
            className="cart-drawer__close"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="text-4xl">🛒</span>
            <p className="text-sm text-[#5a5a55]">{t('emptyCart')}</p>
            <Link
              href={`/${locale}/${slug}/products`}
              onClick={closeCart}
              className="btn-storefront btn-storefront--ghost"
            >
              {t('continueShopping')}
            </Link>
          </div>
        ) : (
          <div className="cart-drawer__list">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variantId ?? 'default'}`}
                className="cart-drawer__item"
              >
                {/* Thumbnail */}
                <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-[#f1ede7]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* Info */}
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="truncate text-sm font-medium text-[#1a1a1a]">
                    {item.name}
                  </span>
                  {item.variantId && (
                    <span className="text-xs text-[#5a5a55]">
                      {t('variantLabel')}: {item.variantName}
                    </span>
                  )}
                  <span className="text-sm font-semibold text-[#1a1a1a]">
                    {formatPrice(item.price)}
                  </span>

                  {/* Quantity stepper */}
                  <div className="mt-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(
                          item.productId,
                          item.variantId,
                          item.quantity - 1,
                        )
                      }
                      aria-label={t('decreaseQuantity')}
                      className="cart-drawer__stepper"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-sm font-medium">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(
                          item.productId,
                          item.variantId,
                          item.quantity + 1,
                        )
                      }
                      aria-label={t('increaseQuantity')}
                      className="cart-drawer__stepper"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Remove */}
                <button
                  type="button"
                  onClick={() => removeItem(item.productId, item.variantId)}
                  aria-label={t('removeItem')}
                  className="cart-drawer__remove"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-[#e5e0d8] px-6 py-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="label-sm text-[#5a5a55]">{t('subtotal')}</span>
              <span className="text-lg font-semibold text-[#1a1a1a]">
                {formatPrice(subtotal)}
              </span>
            </div>
            {/* Checkout placeholder — real checkout page comes in a later task. */}
            <Link
              href={`/${locale}/${slug}/checkout`}
              onClick={closeCart}
              className="btn-storefront btn-storefront--accent w-full"
            >
              {t('checkout')}
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
