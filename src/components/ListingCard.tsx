import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  Gavel,
  Heart,
  Sparkles,
  Star,
  Tag,
  User as UserIcon,
  XCircle,
} from 'lucide-react';
import type { Breed, Category, Listing, Region, SellerProfile } from '../types/marketplace';
import { formatPriceSar } from '../lib/format';
import { useI18n } from '../lib/i18n';
import { trBreedName, trCategoryName, trCityName, trRegionName } from '../lib/bilingual';
import {
  resolveListingStatusBadge,
  type ListingStatusBadgeKind,
} from '../lib/marketplace-helpers';
import { SafeImage } from './SafeImage';

interface ListingCardProps {
  listing: Listing;
  category?: Category;
  breed?: Breed;
  subCategory?: Category;
  region?: Region;
  seller?: SellerProfile;
  isFavorite: boolean;
  isLiked?: boolean;
  currentUserId?: string | null;
  variant?: 'default' | 'showcase';
  onSelect: (listing: Listing) => void;
  onSelectSeller?: (sellerId: string) => void;
  onToggleFavorite: (listingId: string) => void;
  onToggleLike?: (listingId: string) => void;
}

const STATUS_BADGE_STYLES: Record<ListingStatusBadgeKind, string> = {
  sold: 'bg-[#16100A]/80 text-white border-white/15',
  featured: 'bg-[#3D2E20]/90 text-[#F3D393] border-[#C79A54]/45',
  new: 'bg-[#163626]/90 text-white border-[#5DAA7A]/40',
  pending: 'bg-[#3D2E20]/90 text-white border-[#C79A54]/45',
  rejected: 'bg-red-800/95 text-white border-red-200/30',
  draft: 'bg-[#2C2015]/90 text-white border-white/15',
  expired: 'bg-[#2C2015]/90 text-white border-white/15',
};

function StatusBadgeIcon({ kind }: { kind: ListingStatusBadgeKind }) {
  switch (kind) {
    case 'sold':
      return <CheckCircle2 size={11} aria-hidden="true" />;
    case 'featured':
      return <Star size={11} className="fill-current" aria-hidden="true" />;
    case 'new':
      return <Sparkles size={11} className="text-[#86EFAC]" aria-hidden="true" />;
    case 'rejected':
      return <XCircle size={11} aria-hidden="true" />;
    default:
      return <Clock size={11} aria-hidden="true" />;
  }
}

export function ListingCard({
  listing,
  category,
  breed,
  region,
  seller,
  isFavorite,
  onSelect,
  onSelectSeller,
  onToggleFavorite,
}: ListingCardProps) {
  const { lang, isEn } = useI18n();
  const coverImage = listing.images[0]?.url || breed?.imageUrl;
  const viewsCount = listing.viewsCount ?? 0;
  const isOpenBid = Boolean(listing.allowPriceOffers || listing.isNegotiable);
  const highestBid =
    typeof listing.highestBid === 'number' && listing.highestBid > 0 ? listing.highestBid : 0;
  const displayPrice = highestBid > 0 ? highestBid : listing.priceAmount;
  const isSold = listing.status === 'Sold';

  const categoryLabel = category
    ? trCategoryName(category.name, lang)
    : isEn
    ? 'Livestock'
    : 'مواشي';
  const breedLabel = breed
    ? trBreedName(breed.name, lang)
    : isEn
    ? 'Saudi Livestock'
    : 'أغنام سعودية';
  const cityText =
    trCityName(listing.city, lang) || trRegionName(region?.name, lang) || '';

  const sellerName = seller?.displayName || (isEn ? 'Breeder' : 'مربٍّ');
  const statusBadge = resolveListingStatusBadge(listing, { lang });
  const DirArrow = isEn ? ArrowRight : ArrowLeft;

  const priceLabel = !isOpenBid
    ? isEn
      ? 'Fixed Price'
      : 'السعر (بالحد)'
    : highestBid > 0
    ? isEn
      ? 'Top Bid'
      : 'أعلى سوم'
    : listing.priceAmount > 0
    ? isEn
      ? 'Open Bid · From'
      : 'على السوم · يبدأ من'
    : isEn
    ? 'Sale Type'
    : 'طريقة البيع';

  return (
    <article
      onClick={() => onSelect(listing)}
      className={`group flex h-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-200 hover:-translate-y-1 hover:border-[#C79A54] hover:shadow-[0_14px_30px_-16px_rgba(61,46,32,0.22)] dark:bg-[var(--color-surface)] ${
        listing.isFeatured && !isSold
          ? 'border-[#C79A54]/55 shadow-[0_8px_22px_-14px_rgba(61,46,32,0.22)]'
          : 'border-[var(--color-border)] shadow-[0_8px_20px_-16px_rgba(61,46,32,0.16)]'
      } ${isSold ? 'opacity-90' : ''}`}
    >
      {/* Clean 16:10 Image Surface (Munaqiya-inspired minimal overlays) */}
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[var(--color-cream)]">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(listing);
          }}
          aria-label={
            isEn ? `View details for ${listing.title}` : `عرض تفاصيل ${listing.title}`
          }
          className="block h-full w-full cursor-pointer text-start focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--color-gold)]"
        >
          <SafeImage
            src={coverImage}
            alt={listing.title}
            width={640}
            height={400}
            loading="lazy"
            decoding="async"
            className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] ${
              isSold ? 'grayscale-[30%]' : ''
            }`}
          />
        </button>

        {/* Bottom Legibility Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#160F08]/75 via-[#160F08]/15 to-transparent"
        />

        {/* Top-Start Sale Type Pill */}
        <span
          className={`pointer-events-none absolute top-2.5 start-2.5 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold backdrop-blur-xs ${
            isOpenBid
              ? 'border-[#C79A54]/55 bg-[#2A1E12]/85 text-[#F3D393]'
              : 'border-white/20 bg-[#183628]/88 text-white'
          }`}
        >
          {isOpenBid ? (
            <Gavel size={11} aria-hidden="true" />
          ) : (
            <Tag size={11} aria-hidden="true" />
          )}
          <span>{isOpenBid ? (isEn ? 'Open Bid' : 'على السوم') : isEn ? 'Fixed' : 'بالحد'}</span>
        </span>

        {/* Top-End Single Status Pill */}
        {statusBadge ? (
          <span
            data-status-badge={statusBadge.kind}
            className={`pointer-events-none absolute top-2.5 end-2.5 inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold backdrop-blur-xs whitespace-nowrap ${STATUS_BADGE_STYLES[statusBadge.kind]}`}
          >
            <StatusBadgeIcon kind={statusBadge.kind} />
            <span>{statusBadge.label}</span>
          </span>
        ) : (
          <span
            data-status-badge="available"
            className="pointer-events-none absolute top-2.5 end-2.5 inline-flex items-center gap-1.5 rounded-md border border-[#5DAA7A]/40 bg-[#183628]/88 px-2 py-0.5 text-[11px] font-bold text-white backdrop-blur-xs whitespace-nowrap"
          >
            <CheckCircle2 size={11} className="text-[#6EE7B7]" aria-hidden="true" />
            <span>{isEn ? 'Available' : 'متاح'}</span>
          </span>
        )}

        {/* Bottom-Start Views Counter */}
        <span
          data-testid="listing-views-count"
          title={isEn ? `${viewsCount} views` : `${viewsCount} مشاهدة`}
          className="pointer-events-none absolute bottom-2.5 start-2.5 inline-flex items-center gap-1 rounded-md bg-[#120D08]/75 px-2 py-0.5 text-[11px] font-semibold text-white/95 backdrop-blur-xs tabular-nums"
        >
          <Eye size={11} aria-hidden="true" />
          <span>
            {viewsCount.toLocaleString('en-US')} {isEn ? 'views' : 'مشاهدة'}
          </span>
        </span>

        {/* Bottom-End Compact Favorite Toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(listing.id);
          }}
          aria-label={
            isFavorite
              ? isEn
                ? 'Remove from favorites'
                : 'إزالة من المفضلة'
              : isEn
              ? 'Add to favorites'
              : 'إضافة إلى المفضلة'
          }
          aria-pressed={isFavorite}
          className="absolute bottom-2 end-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#6B6B6B] shadow-xs backdrop-blur-xs transition-transform hover:scale-105 dark:bg-[#241A11]/90 dark:text-[#C79A54] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-gold)]"
        >
          <Heart
            size={15}
            className={
              isFavorite ? 'fill-red-500 text-red-500' : 'hover:text-red-500'
            }
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Minimal, Airy Body (Full Title, Category + Breed • City, Footer) */}
      <div className="flex min-w-0 flex-1 flex-col p-4">
        <h3 className="min-w-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(listing);
            }}
            className="w-full text-start font-display text-[15px] font-extrabold leading-[1.45] text-[var(--color-ink)] transition-colors hover:text-[var(--color-green-ink)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-gold)] rounded-sm"
          >
            {listing.title}
          </button>
        </h3>

        <div className="mt-2 mb-4 flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-[var(--color-muted)]">
          <span className="shrink-0 rounded-md border border-[#C79A54]/30 bg-[#FAF4E8] px-2 py-0.5 text-[11px] font-bold text-[#7A582B] dark:border-[#C79A54]/35 dark:bg-[#332619] dark:text-[#E6C891]">
            {categoryLabel}
          </span>
          <span className="truncate">{breedLabel}</span>
          {cityText && (
            <>
              <span aria-hidden="true" className="text-[var(--color-border)]">
                •
              </span>
              <span className="truncate">{cityText}</span>
            </>
          )}
        </div>

        {/* Clean Split Footer: Price on Start, Seller + Details CTA on End */}
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-[var(--color-border)]/80 pt-3">
          <div className="min-w-0">
            <span className="block text-[11px] font-semibold text-[var(--color-muted)]">
              {priceLabel}
            </span>
            {displayPrice > 0 ? (
              <div className="mt-0.5 flex items-baseline gap-1 font-display tabular-nums leading-tight">
                <strong className="text-[18px] font-black text-[var(--color-green-ink)]">
                  {formatPriceSar(displayPrice, lang)}
                </strong>
              </div>
            ) : (
              <span className="mt-0.5 block font-display text-[16px] font-black text-[var(--color-gold-hover)] dark:text-[var(--color-gold)]">
                {isEn ? 'Open Bid' : 'على السوم'}
              </span>
            )}
          </div>

          <div className="min-w-0 text-end">
            <div className="mb-1 flex items-center justify-end gap-1 text-[11.5px] text-[var(--color-muted)]">
              <UserIcon size={12} className="shrink-0" aria-hidden="true" />
              {onSelectSeller && seller ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectSeller(seller.userId);
                  }}
                  title={sellerName}
                  className="max-w-[110px] truncate font-medium text-[var(--color-muted)] hover:text-[var(--color-green-ink)] hover:underline cursor-pointer"
                >
                  {sellerName}
                </button>
              ) : (
                <span title={sellerName} className="max-w-[110px] truncate font-medium">
                  {sellerName}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(listing);
              }}
              className="inline-flex items-center gap-1 text-[12.5px] font-extrabold text-[var(--color-green-ink)] hover:underline cursor-pointer whitespace-nowrap"
            >
              <span>
                {isOpenBid
                  ? isEn
                    ? 'Bid & Details'
                    : 'سُم وتفاصيل'
                  : isEn
                  ? 'Buy & Details'
                  : 'شراء وتفاصيل'}
              </span>
              <DirArrow size={13} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
