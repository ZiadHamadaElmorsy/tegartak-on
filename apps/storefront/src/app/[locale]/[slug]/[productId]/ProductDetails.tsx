'use client';

import { useState } from 'react';
import { useCart } from '@/lib/cart-context';

// Mirrors the Prisma `Product` + `Variant` models (see packages/database/prisma/schema.prisma)
export type ProductAvailability = 'IN_STOCK' | 'OUT_OF_STOCK';

export interface ProductVariant {
  id: string;
  name: string;
  priceOverride?: number | null;
  availability: ProductAvailability;
  image?: string | null;
}

export interface ProductDetail {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  coverImage: string;
  images?: string[] | null;
  availability: ProductAvailability;
  variants?: ProductVariant[] | null;
}

interface ProductDetailsProps {
  product: ProductDetail;
  locale: string;
  t: {
    addToCart: string;
    outOfStock: string;
    orderViaWhatsApp: string;
    description: string;
    variants: string;
  };
}

export default function ProductDetails({
  product,
  locale,
  t,
}: ProductDetailsProps) {
  const { addItem, openCart } = useCart();
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    product.variants && product.variants.length > 0
      ? product.variants[0].id
      : null,
  );
  const [activeImage, setActiveImage] = useState<string>(product.coverImage);

  const selectedVariant =
    product.variants?.find((v) => v.id === selectedVariantId) ?? null;

  // Effective price: variant priceOverride wins, otherwise product price
  const price =
    selectedVariant?.priceOverride != null
      ? selectedVariant.priceOverride
      : product.price;

  // Effective availability: variant availability wins, otherwise product availability
  const availability =
    selectedVariant?.availability ?? product.availability;

  // Effective image: variant image wins, otherwise fall back to cover image
  const displayImage = selectedVariant?.image ?? activeImage;

  const formatPrice = (value: number) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'USD',
    }).format(value);

  // All gallery images (cover + extras), deduped
  const galleryImages = Array.from(
    new Set([product.coverImage, ...(product.images ?? [])]),
  );

  const isOutOfStock = availability === 'OUT_OF_STOCK';

  // WhatsApp click-to-chat with a pre-filled message containing the product name.
  // Phone number is a placeholder until a real store number is wired up.
  const whatsappMessage = encodeURIComponent(
    `Hello! I'm interested in "${product.name}".`,
  );
  const whatsappHref = `https://wa.me/20000000000?text=${whatsappMessage}`;

  // Add the current selection (product + selected variant) to the cart.
  // The price is snapshotted at add-time (variant override wins, else product
  // price). After adding, we open the cart drawer as a lightweight confirmation.
  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      variantId: selectedVariant?.id ?? null,
      variantName: selectedVariant?.name ?? null,
      name: product.name,
      image: displayImage,
      price,
    });
    openCart();
  };

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
      {/* ===== Gallery ===== */}
      <div className="flex flex-col gap-4">
        <div className="product-gallery__main flex items-center justify-center overflow-hidden rounded-[1.5rem] bg-[#f1ede7]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={displayImage}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        </div>

        {galleryImages.length > 1 && (
          <div className="flex flex-wrap gap-3">
            {galleryImages.map((image) => (
              <button
                key={image}
                type="button"
                onClick={() => setActiveImage(image)}
                aria-label={product.name}
                className={`product-gallery__thumb overflow-hidden rounded-xl ${
                  activeImage === image
                    ? 'product-gallery__thumb--active'
                    : ''
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ===== Info ===== */}
      <div className="flex flex-col gap-6">
        <h1 className="headline-md">{product.name}</h1>

        <span className="text-2xl font-semibold text-[#1a1a1a]">
          {formatPrice(price)}
        </span>

        {/* Variant pills */}
        {product.variants && product.variants.length > 0 && (
          <div className="flex flex-col gap-3">
            <span className="label-sm text-[#5a5a55]">{t.variants}</span>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((variant) => {
                const isSelected = variant.id === selectedVariantId;
                const isVariantOut = variant.availability === 'OUT_OF_STOCK';
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    disabled={isVariantOut}
                    className={`variant-pill ${
                      isSelected ? 'variant-pill--active' : ''
                    } ${isVariantOut ? 'variant-pill--disabled' : ''}`}
                  >
                    {variant.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Availability + CTA */}
        {isOutOfStock ? (
          <span className="inline-flex h-12 w-full items-center justify-center rounded-[24px] bg-[#f1ede7] text-sm font-medium text-[#5a5a55]">
            {t.outOfStock}
          </span>
        ) : (
          <button
            type="button"
            onClick={handleAddToCart}
            className="btn-storefront btn-storefront--accent w-full"
          >
            {t.addToCart}
          </button>
        )}

        {/* WhatsApp click-to-chat */}
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-storefront btn-storefront--ghost inline-flex w-full items-center justify-center"
        >
          {t.orderViaWhatsApp}
        </a>

        {/* Description */}
        {product.description && (
          <div className="flex flex-col gap-2 border-t border-[#e5e0d8] pt-6">
            <span className="label-sm text-[#5a5a55]">{t.description}</span>
            <p className="text-base leading-relaxed text-[#1a1a1a]">
              {product.description}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
