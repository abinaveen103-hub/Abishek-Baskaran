import {useEffect, useMemo, useRef, useState} from 'react';
import {Minus, Plus, Search, X} from 'lucide-react';
import {
  ALL_PRODUCE,
  EXTRA_BOXES,
  FEATURED_PRODUCE,
  FRUITS_CATALOG,
  HERO_PRODUCE_MEDIA,
  KEERAI_CATALOG,
  MARKET_SERVICES,
  STORE_PROMISES,
  VEGETABLES_CATALOG,
  WEEKLY_HARVEST_BOX,
  type ProduceCategory,
  type ProduceItem,
} from './data/marketData';
import {Header} from './components/Header';
import {ResponsiveImage} from './components/ResponsiveImage';
import {CartDrawer, type CartEntry} from './components/CartDrawer';
import {ContactSection} from './components/ContactSection';
import {Tilt3DCard} from './components/Tilt3DCard';

type CategoryFilter = 'All' | ProduceCategory;

const FILTER_TABS: CategoryFilter[] = [
  'All',
  'Vegetables',
  'Fruits',
  'Keerai',
  'Boxes',
];

const STORAGE_KEY = 'boss-veg-fruit-list-v2';

const CATEGORY_ACCENT: Record<
  ProduceCategory,
  {
    headerBg: string;
    border: string;
    text: string;
    subText: string;
    activeBtn: string;
    hoverBtn: string;
  }
> = {
  Vegetables: {
    headerBg: 'bg-emerald-deep text-ivory',
    border: 'border-t-gold',
    text: 'text-ivory',
    subText: 'text-ivory/75',
    activeBtn: 'bg-emerald-deep text-gold-light shadow-[0_2px_0_#05140f]',
    hoverBtn: 'hover:border-emerald-deep hover:text-emerald-deep hover:bg-emerald-soft/70',
  },
  Fruits: {
    headerBg: 'bg-gold-soft text-emerald-deep',
    border: 'border-t-gold',
    text: 'text-emerald-deep',
    subText: 'text-ink-secondary',
    activeBtn: 'bg-gold text-emerald-deep shadow-[0_2px_0_#825e18]',
    hoverBtn: 'hover:border-gold hover:text-gold-deep hover:bg-gold-soft/80',
  },
  Keerai: {
    headerBg: 'bg-mist text-emerald-deep',
    border: 'border-t-emerald-deep',
    text: 'text-emerald-deep',
    subText: 'text-ink-secondary',
    activeBtn: 'bg-emerald-deep text-ivory shadow-[0_2px_0_#05140f]',
    hoverBtn: 'hover:border-emerald-deep hover:text-emerald-deep hover:bg-mist',
  },
  Boxes: {
    headerBg: 'bg-emerald-mid text-ivory',
    border: 'border-t-gold-light',
    text: 'text-ivory',
    subText: 'text-ivory/75',
    activeBtn: 'bg-emerald-mid text-gold-light shadow-[0_2px_0_#05140f]',
    hoverBtn: 'hover:border-emerald-deep hover:text-emerald-deep hover:bg-emerald-soft/70',
  },
};

const PROMISE_STYLES = [
  'border-gold/30 border-t-gold bg-emerald-mid/90 text-ivory shadow-[0_6px_0_#05140f,0_16px_30px_rgba(0,0,0,0.28)]',
  'border-hairline border-t-gold bg-ivory text-emerald-deep shadow-[0_6px_0_#c9beaa,0_16px_30px_rgba(0,0,0,0.18)]',
  'border-gold/30 border-t-gold bg-emerald-mid/90 text-ivory shadow-[0_6px_0_#05140f,0_16px_30px_rgba(0,0,0,0.28)]',
  'border-hairline border-t-gold bg-ivory text-emerald-deep shadow-[0_6px_0_#c9beaa,0_16px_30px_rgba(0,0,0,0.18)]',
];

const PROMISE_NUM_COLORS = [
  'text-gold-light',
  'text-emerald-deep',
  'text-gold-light',
  'text-emerald-deep',
];

const PROMISE_LABEL_COLORS = [
  'text-ivory/85',
  'text-ink-secondary',
  'text-ivory/85',
  'text-ink-secondary',
];

const SERVICE_ACCENTS = [
  'border-t-emerald-deep bg-white',
  'border-t-gold bg-white',
  'border-t-emerald-mid bg-white',
];

function makeCartKey(itemId: string, selectedUnit: string): string {
  return `${itemId}__${selectedUnit}`;
}

function loadSavedCart(): CartEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as Array<{
      id: string;
      selectedUnit: string;
      quantity: number;
    }>;
    if (!Array.isArray(parsed)) {
      return [];
    }
    const lookup = new Map(ALL_PRODUCE.map((p) => [p.id, p]));
    return parsed
      .map((entry) => {
        const item = lookup.get(entry.id);
        if (
          !item ||
          typeof entry.selectedUnit !== 'string' ||
          typeof entry.quantity !== 'number' ||
          entry.quantity < 1
        ) {
          return null;
        }
        return {
          key: makeCartKey(item.id, entry.selectedUnit),
          item,
          selectedUnit: entry.selectedUnit,
          quantity: Math.floor(entry.quantity),
        };
      })
      .filter((entry): entry is CartEntry => entry !== null);
  } catch {
    return [];
  }
}

interface CatalogSectionTableProps {
  id: string;
  category: ProduceCategory;
  title: string;
  englishTitle: string;
  items: ProduceItem[];
  selectedUnits: Record<string, string>;
  onSelectUnit: (itemId: string, unit: string) => void;
  quantityMap: Map<string, number>;
  onAdd: (item: ProduceItem, selectedUnit: string) => void;
  onUpdateQuantity: (cartKey: string, delta: number) => void;
}

function CatalogSectionTable({
  id,
  category,
  title,
  englishTitle,
  items,
  selectedUnits,
  onSelectUnit,
  quantityMap,
  onAdd,
  onUpdateQuantity,
}: CatalogSectionTableProps) {
  if (items.length === 0) {
    return null;
  }

  const accent = CATEGORY_ACCENT[category];

  return (
    <div id={id} className="mt-14 scroll-mt-24">
      <div
        className={`flex flex-wrap items-baseline justify-between gap-2 rounded-t-lg border border-b-0 border-t-4 border-hairline px-5 py-4 ${accent.headerBg} ${accent.border}`}
      >
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h3 className={`font-display text-2xl font-bold tracking-tight ${accent.text}`}>
            {title}
          </h3>
          <span className={`text-sm font-medium ${accent.subText}`}>
            {englishTitle}
          </span>
        </div>
        <p className={`font-mono text-xs font-medium tabular-nums ${accent.text}`}>
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </p>
      </div>

      <div className="overflow-x-auto rounded-b-lg border border-hairline bg-white shadow-[0_8px_24px_rgba(18,33,24,0.06)]">
        <table className="w-full min-w-[660px] text-left text-sm">
          <thead className="border-b border-hairline bg-canvas/80 text-xs font-semibold text-ink-secondary">
            <tr>
              <th scope="col" className="py-3 pl-5 pr-4 font-semibold">
                பெயர் / Item
              </th>
              <th scope="col" className="py-3 pr-4 font-semibold">
                அளவு / Weight
              </th>
              <th scope="col" className="w-24 py-3 pr-4 font-semibold text-right">
                விலை / Rate
              </th>
              <th scope="col" className="w-36 py-3 pr-5 font-semibold text-right">
                Add
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {items.map((item) => {
              const hasWeightOptions =
                Array.isArray(item.unitOptions) && item.unitOptions.length > 0;
              const activeUnit = hasWeightOptions
                ? selectedUnits[item.id] ?? item.unitOptions![0]
                : item.unit;
              const cartKey = makeCartKey(item.id, activeUnit);
              const qty = quantityMap.get(cartKey) ?? 0;

              return (
                <tr
                  key={item.id}
                  className="transition-colors duration-150 hover:bg-canvas"
                >
                  <td className="py-3.5 pl-5 pr-4">
                    <p className="font-semibold text-ink">{item.tamilName}</p>
                    <p className="text-xs text-ink-secondary">{item.name}</p>
                  </td>

                  <td className="py-3.5 pr-4">
                    {hasWeightOptions ? (
                      <div
                        role="group"
                        aria-label={`Select weight for ${item.tamilName}`}
                        className="inline-flex items-center gap-1 rounded-md bg-surface-muted p-1"
                      >
                        {item.unitOptions!.map((option) => {
                          const isSelected = activeUnit === option;
                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() => onSelectUnit(item.id, option)}
                              aria-pressed={isSelected}
                              className={`min-h-8 rounded-sm px-2.5 py-1 font-mono text-xs font-medium whitespace-nowrap transition-all duration-150 cursor-pointer ${
                                isSelected
                                  ? `${accent.activeBtn} -translate-y-px`
                                  : 'text-ink-secondary hover:bg-white hover:text-ink'
                              }`}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <span className="text-xs font-medium text-ink-secondary whitespace-nowrap">
                        {item.unit}
                      </span>
                    )}
                  </td>

                  {/* Intentionally blank rate cell as requested */}
                  <td className="py-3.5 pr-4 text-right font-mono text-sm text-ink-tertiary">
                    &nbsp;
                  </td>

                  <td className="py-3.5 pr-5 text-right">
                    {qty > 0 ? (
                      <div className="inline-flex items-center rounded-md border border-hairline-strong bg-white shadow-xs">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(cartKey, -1)}
                          aria-label={`Remove one ${item.tamilName} ${activeUnit}`}
                          className="inline-flex h-8 w-8 items-center justify-center text-ink hover:bg-surface-muted cursor-pointer"
                        >
                          <Minus className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <span className="min-w-7 text-center font-mono text-xs font-semibold text-ink tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(cartKey, 1)}
                          aria-label={`Add one more ${item.tamilName} ${activeUnit}`}
                          className="inline-flex h-8 w-8 items-center justify-center text-ink hover:bg-surface-muted cursor-pointer"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAdd(item, activeUnit)}
                        className={`inline-flex min-h-8 items-center justify-center rounded-md border border-hairline-strong bg-white px-3.5 py-1 text-xs font-semibold text-ink whitespace-nowrap shadow-[0_2px_0_#d5cbbd] transition-all duration-150 active:translate-y-px active:shadow-none cursor-pointer ${accent.hoverBtn}`}
                      >
                        Add
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function App() {
  const [cart, setCart] = useState<CartEntry[]>(() => loadSavedCart());
  const [selectedUnits, setSelectedUnits] = useState<Record<string, string>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const compact = cart.map(({item, selectedUnit, quantity}) => ({
        id: item.id,
        selectedUnit,
        quantity,
      }));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage quota or private-mode errors.
    }
  }, [cart]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart],
  );

  const quantityMap = useMemo(
    () => new Map(cart.map((entry) => [entry.key, entry.quantity])),
    [cart],
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  };

  const handleSelectUnit = (itemId: string, unit: string) => {
    setSelectedUnits((prev) => ({...prev, [itemId]: unit}));
  };

  const handleAddToCart = (item: ProduceItem, unit?: string) => {
    const chosenUnit = unit ?? item.unit;
    const key = makeCartKey(item.id, chosenUnit);
    setCart((prev) => {
      const existing = prev.find((entry) => entry.key === key);
      if (existing) {
        return prev.map((entry) =>
          entry.key === key ? {...entry, quantity: entry.quantity + 1} : entry,
        );
      }
      return [...prev, {key, item, selectedUnit: chosenUnit, quantity: 1}];
    });
    showToast(`${item.tamilName} (${chosenUnit}) சேர்க்கப்பட்டது`);
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.key === key ? {...entry, quantity: entry.quantity + delta} : entry,
        )
        .filter((entry) => entry.quantity > 0),
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((entry) => entry.key !== key));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesSearchAndCategory = (item: ProduceItem) => {
    const matchesCat =
      categoryFilter === 'All' || item.category === categoryFilter;
    if (!matchesCat) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      item.tamilName.toLowerCase().includes(normalizedQuery) ||
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.origin.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery) ||
      item.category.toLowerCase().includes(normalizedQuery)
    );
  };

  const visibleFeatured = useMemo(
    () => FEATURED_PRODUCE.filter(matchesSearchAndCategory),
    [categoryFilter, normalizedQuery],
  );

  const showBoxHighlight = useMemo(
    () => matchesSearchAndCategory(WEEKLY_HARVEST_BOX),
    [categoryFilter, normalizedQuery],
  );

  const visibleVegetables = useMemo(
    () => VEGETABLES_CATALOG.filter(matchesSearchAndCategory),
    [categoryFilter, normalizedQuery],
  );

  const visibleFruits = useMemo(
    () => FRUITS_CATALOG.filter(matchesSearchAndCategory),
    [categoryFilter, normalizedQuery],
  );

  const visibleKeerai = useMemo(
    () => KEERAI_CATALOG.filter(matchesSearchAndCategory),
    [categoryFilter, normalizedQuery],
  );

  const visibleExtraBoxes = useMemo(
    () => EXTRA_BOXES.filter(matchesSearchAndCategory),
    [categoryFilter, normalizedQuery],
  );

  const noResults =
    visibleFeatured.length === 0 &&
    !showBoxHighlight &&
    visibleVegetables.length === 0 &&
    visibleFruits.length === 0 &&
    visibleKeerai.length === 0 &&
    visibleExtraBoxes.length === 0;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-sm focus:bg-market focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to content
      </a>

      <Header cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />

      <main id="main-content">
        {/* Hero Section (#home) — Luxury Royal Emerald (#0B261D) with Champagne Gold (#C69A43) & Floating 3D Produce */}
        <section
          id="home"
          aria-labelledby="hero-heading"
          className="relative scroll-mt-20 overflow-hidden border-b border-gold/25 bg-emerald-deep text-ivory"
        >
          {/* Soft ambient Champagne Gold rim glow behind the 3D produce render */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-[6%] h-[460px] w-[460px] rounded-full bg-gold/16 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-20 h-80 w-80 rounded-full bg-emerald-mid/70 blur-3xl"
          />

          <div className="relative mx-auto max-w-6xl px-6 pt-12 pb-16 lg:px-8 lg:pt-16 lg:pb-20">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-12">
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-gold-light">
                    Kadamalaikundu, Theni, Tamil Nadu 625579 · காய்கறி · பழம் · கீரை
                  </p>
                  <h1
                    id="hero-heading"
                    className="mt-4 font-display text-[clamp(2.35rem,4.1vw,3.55rem)] font-bold leading-[1.12] tracking-[-0.02em] text-ivory"
                  >
                    தினசரி புதிய{' '}
                    <span className="italic text-gold-light">
                      காய்கறி
                    </span>
                    , பழங்கள் &amp; கீரை வகைகள்.
                  </h1>
                  <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ivory/80 sm:text-base">
                    Choose your required weight — 250g, 500g, 750g, or 1kg — build
                    your list, and place an order for fresh same-day delivery or
                    store pickup.
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4 pt-2">
                  <a
                    href="#full-catalog"
                    className="btn-3d-gold inline-flex min-h-11 items-center justify-center rounded-md px-6 py-2.5 text-sm font-semibold text-emerald-deep whitespace-nowrap"
                  >
                    Browse Full Catalog
                  </a>
                  <a
                    href="#catalog-keerai"
                    onClick={() => setCategoryFilter('Keerai')}
                    className="inline-flex min-h-11 items-center rounded-md border border-gold/50 bg-emerald-mid/80 px-4 py-2 text-sm font-semibold text-ivory whitespace-nowrap transition-colors hover:border-gold-light hover:bg-emerald-mid active:translate-y-px"
                  >
                    கீரை வகைகள்
                  </a>
                </div>
              </div>

              {/* Floating 3D studio produce showcase inside interactive Tilt3DCard */}
              <figure className="relative flex flex-col lg:col-span-7">
                <div className="animate-float-3d relative">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-3 rounded-2xl bg-gradient-to-br from-gold/25 via-transparent to-emerald-mid/35 blur-md"
                  />
                  <Tilt3DCard
                    maxTilt={7}
                    glareColor="rgba(226, 190, 114, 0.22)"
                    className="relative rounded-2xl border border-gold/40 bg-[#071a14] p-1.5 shadow-[0_32px_72px_rgba(0,0,0,0.58)]"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-emerald-deep">
                      <ResponsiveImage
                        src={HERO_PRODUCE_MEDIA.image}
                        alt={HERO_PRODUCE_MEDIA.alt}
                        fallbackLabel="Morning fresh 3D produce showcase"
                        className="h-full w-full object-cover"
                        loading="eager"
                      />
                    </div>
                  </Tilt3DCard>
                </div>

                <figcaption className="relative mt-5 text-xs font-medium text-ivory/75">
                  {HERO_PRODUCE_MEDIA.caption}
                </figcaption>
              </figure>
            </div>

            {/* Elevated 3D stat tiles alternating Royal Emerald & Warm Ivory */}
            <dl className="mt-16 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
              {STORE_PROMISES.map((promise, idx) => (
                <div
                  key={promise.label}
                  className={`stat-3d-tile rounded-lg border border-t-4 px-5 py-5 ${PROMISE_STYLES[idx % PROMISE_STYLES.length]}`}
                >
                  <dt
                    className={`font-display text-3xl font-bold tracking-tight tabular-nums sm:text-4xl ${PROMISE_NUM_COLORS[idx % PROMISE_NUM_COLORS.length]}`}
                  >
                    {promise.value}
                  </dt>
                  <dd
                    className={`mt-1.5 text-sm font-medium leading-snug ${PROMISE_LABEL_COLORS[idx % PROMISE_LABEL_COLORS.length]}`}
                  >
                    {promise.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          {/* Fine Champagne Gold horizon divider */}
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-emerald-deep via-gold to-emerald-deep"
          />
        </section>

        {/* Storefront Catalog & Services (#services) */}
        <section
          id="services"
          aria-labelledby="shop-heading"
          className="scroll-mt-20 border-b border-hairline bg-surface"
        >
          <div className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-24">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2
                  id="shop-heading"
                  className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl"
                >
                  காய்கறி, பழம் &amp; கீரை கேட்டலாக்
                </h2>
                <p className="mt-2 max-w-xl text-[15px] text-ink-secondary">
                  {VEGETABLES_CATALOG.length} vegetables, {FRUITS_CATALOG.length}{' '}
                  fruits, and {KEERAI_CATALOG.length} keerai varieties. Select
                  250g, 500g, 750g, or 1kg for each item.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                {/* Search input */}
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-market"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="தமிழ் அல்லது English..."
                    aria-label="Search vegetables, fruits, and keerai in Tamil or English"
                    className="h-10 w-full rounded-md border border-hairline-strong bg-canvas pl-9 pr-8 text-sm text-ink placeholder:text-ink-tertiary/80 shadow-xs focus:border-market sm:w-56"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 text-ink-tertiary hover:text-ink cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Category filter tabs */}
                <div
                  role="tablist"
                  aria-label="Filter produce by category"
                  className="flex items-center gap-1 overflow-x-auto rounded-md border border-hairline bg-surface-muted p-1"
                >
                  {FILTER_TABS.map((tab) => {
                    const active = categoryFilter === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setCategoryFilter(tab)}
                        className={`min-h-8 rounded-sm px-3 py-1 text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer ${
                          active
                            ? 'bg-emerald-deep text-gold-light shadow-[0_2px_0_#05140f]'
                            : 'text-ink-secondary hover:bg-white hover:text-emerald-deep'
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {noResults ? (
              <div className="mt-12 rounded-lg border border-hairline bg-canvas p-10 text-center">
                <p className="font-display text-xl font-semibold text-ink">
                  “{searchQuery}” கிடைக்கவில்லை
                </p>
                <p className="mt-2 text-sm text-ink-secondary">
                  Try searching in Tamil or English, or reset the category filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCategoryFilter('All');
                  }}
                  className="btn-3d-emerald mt-5 inline-flex min-h-10 items-center justify-center rounded-md px-4 py-2 text-sm font-semibold text-ivory cursor-pointer"
                >
                  Show Full Catalog
                </button>
              </div>
            ) : (
              <>
                {/* Featured 4-card interactive 3D Tilt grid */}
                {visibleFeatured.length > 0 && !normalizedQuery && (
                  <div className="mt-10 grid gap-7 sm:grid-cols-2">
                    {visibleFeatured.map((item) => {
                      const cartKey = makeCartKey(item.id, item.unit);
                      const qty = quantityMap.get(cartKey) ?? 0;
                      const accent = CATEGORY_ACCENT[item.category];
                      return (
                        <Tilt3DCard
                          key={item.id}
                          maxTilt={5}
                          className={`card-3d-surface group flex flex-col overflow-hidden rounded-xl border border-t-4 border-hairline bg-white ${accent.border}`}
                        >
                          {item.image && (
                            <div className="aspect-[4/3] w-full overflow-hidden border-b border-hairline bg-surface-muted">
                              <ResponsiveImage
                                src={item.image}
                                alt={item.imageAlt ?? item.name}
                                fallbackLabel={item.tamilName}
                                className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                              />
                            </div>
                          )}

                          <div className="flex flex-1 flex-col justify-between p-6">
                            <div>
                              <p className="text-xs text-ink-tertiary">
                                <span className="font-semibold text-gold-deep">
                                  {item.category}
                                </span>
                                <span className="mx-1.5" aria-hidden="true">
                                  ·
                                </span>
                                {item.origin}
                                {item.note && (
                                  <>
                                    <span className="mx-1.5" aria-hidden="true">
                                      ·
                                    </span>
                                    <span className="font-semibold text-berry">
                                      {item.note}
                                    </span>
                                  </>
                                )}
                              </p>
                              <h3 className="mt-1.5 font-display text-xl font-bold tracking-tight text-ink">
                                {item.tamilName}
                              </h3>
                              <p className="text-xs font-medium text-ink-secondary">
                                {item.name}
                              </p>
                              <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                                {item.description}
                              </p>
                            </div>

                            <div className="mt-5 flex items-center justify-between gap-4 border-t border-hairline pt-4">
                              <p className="text-xs font-semibold text-ink-secondary">
                                {item.unit}
                              </p>

                              {qty > 0 ? (
                                <div className="inline-flex items-center rounded-md border border-hairline-strong bg-canvas shadow-xs">
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateQuantity(cartKey, -1)}
                                    aria-label={`Remove one ${item.tamilName}`}
                                    className="inline-flex h-10 w-9 items-center justify-center text-ink transition-colors hover:bg-surface-muted cursor-pointer"
                                  >
                                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <span className="min-w-8 text-center font-mono text-xs font-semibold text-ink tabular-nums">
                                    {qty}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateQuantity(cartKey, 1)}
                                    aria-label={`Add one more ${item.tamilName}`}
                                    className="inline-flex h-10 w-9 items-center justify-center text-ink transition-colors hover:bg-surface-muted cursor-pointer"
                                  >
                                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleAddToCart(item)}
                                  className="btn-3d-gold inline-flex min-h-10 items-center justify-center rounded-md px-4 py-2 text-sm font-semibold text-emerald-deep whitespace-nowrap cursor-pointer"
                                >
                                  Add to Basket
                                </button>
                              )}
                            </div>
                          </div>
                        </Tilt3DCard>
                      );
                    })}
                  </div>
                )}

                {/* Weekly Family Harvest Box 3D horizontal showcase */}
                {showBoxHighlight && !normalizedQuery && (
                  <Tilt3DCard
                    maxTilt={3}
                    glareColor="rgba(226, 190, 114, 0.2)"
                    className="card-3d-surface mt-10 grid overflow-hidden rounded-xl border border-t-4 border-t-gold border-hairline bg-gradient-to-br from-white via-ivory to-gold-soft/45 lg:grid-cols-12 lg:items-stretch"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden border-b border-hairline bg-ivory lg:col-span-6 lg:aspect-auto lg:border-r lg:border-b-0">
                      <ResponsiveImage
                        src={WEEKLY_HARVEST_BOX.image ?? ''}
                        alt={WEEKLY_HARVEST_BOX.imageAlt ?? WEEKLY_HARVEST_BOX.name}
                        fallbackLabel={WEEKLY_HARVEST_BOX.tamilName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
                      <div>
                        <p className="text-xs text-ink-tertiary">
                          <span className="font-semibold text-gold-deep">Weekly Box</span>
                          <span className="mx-1.5" aria-hidden="true">
                            ·
                          </span>
                          {WEEKLY_HARVEST_BOX.unit}
                          <span className="mx-1.5" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-semibold text-emerald-deep">
                            {WEEKLY_HARVEST_BOX.note}
                          </span>
                        </p>
                        <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                          {WEEKLY_HARVEST_BOX.tamilName}
                        </h3>
                        <p className="mt-0.5 text-sm font-medium text-ink-secondary">
                          {WEEKLY_HARVEST_BOX.name}
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                          {WEEKLY_HARVEST_BOX.description}
                        </p>
                        {WEEKLY_HARVEST_BOX.contents && (
                          <ul className="mt-5 grid gap-x-6 gap-y-1.5 border-t border-hairline pt-4 text-sm text-ink-secondary sm:grid-cols-2">
                            {WEEKLY_HARVEST_BOX.contents.map((line) => (
                              <li key={line}>{line}</li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-5">
                        <p className="text-xs font-semibold text-ink-secondary">
                          {WEEKLY_HARVEST_BOX.unit}
                        </p>

                        {(quantityMap.get(
                          makeCartKey(WEEKLY_HARVEST_BOX.id, WEEKLY_HARVEST_BOX.unit),
                        ) ?? 0) > 0 ? (
                          <div className="inline-flex items-center rounded-md border border-hairline-strong bg-white shadow-xs">
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateQuantity(
                                  makeCartKey(
                                    WEEKLY_HARVEST_BOX.id,
                                    WEEKLY_HARVEST_BOX.unit,
                                  ),
                                  -1,
                                )
                              }
                              aria-label="Remove one weekly harvest box"
                              className="inline-flex h-11 w-10 items-center justify-center text-ink transition-colors hover:bg-surface-muted cursor-pointer"
                            >
                              <Minus className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <span className="min-w-9 text-center font-mono text-sm font-semibold text-ink tabular-nums">
                              {quantityMap.get(
                                makeCartKey(
                                  WEEKLY_HARVEST_BOX.id,
                                  WEEKLY_HARVEST_BOX.unit,
                                ),
                              )}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateQuantity(
                                  makeCartKey(
                                    WEEKLY_HARVEST_BOX.id,
                                    WEEKLY_HARVEST_BOX.unit,
                                  ),
                                  1,
                                )
                              }
                              aria-label="Add one more weekly harvest box"
                              className="inline-flex h-11 w-10 items-center justify-center text-ink transition-colors hover:bg-surface-muted cursor-pointer"
                            >
                              <Plus className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleAddToCart(WEEKLY_HARVEST_BOX)}
                            className="btn-3d-gold inline-flex min-h-11 items-center justify-center rounded-md px-5 py-2.5 text-sm font-semibold text-emerald-deep whitespace-nowrap cursor-pointer"
                          >
                            Add Harvest Box
                          </button>
                        )}
                      </div>
                    </div>
                  </Tilt3DCard>
                )}

                {/* Complete categorized color-coded catalog tables */}
                <div id="full-catalog" className="scroll-mt-24">
                  <CatalogSectionTable
                    id="catalog-vegetables"
                    category="Vegetables"
                    title="காய்கறிகள்"
                    englishTitle="Vegetables"
                    items={visibleVegetables}
                    selectedUnits={selectedUnits}
                    onSelectUnit={handleSelectUnit}
                    quantityMap={quantityMap}
                    onAdd={handleAddToCart}
                    onUpdateQuantity={handleUpdateQuantity}
                  />

                  <CatalogSectionTable
                    id="catalog-fruits"
                    category="Fruits"
                    title="பழங்கள்"
                    englishTitle="Fruits"
                    items={visibleFruits}
                    selectedUnits={selectedUnits}
                    onSelectUnit={handleSelectUnit}
                    quantityMap={quantityMap}
                    onAdd={handleAddToCart}
                    onUpdateQuantity={handleUpdateQuantity}
                  />

                  <CatalogSectionTable
                    id="catalog-keerai"
                    category="Keerai"
                    title="கீரை வகைகள்"
                    englishTitle="Keerai & Fresh Greens"
                    items={visibleKeerai}
                    selectedUnits={selectedUnits}
                    onSelectUnit={handleSelectUnit}
                    quantityMap={quantityMap}
                    onAdd={handleAddToCart}
                    onUpdateQuantity={handleUpdateQuantity}
                  />

                  <CatalogSectionTable
                    id="catalog-boxes"
                    category="Boxes"
                    title="காய்கறி & பழ பெட்டிகள்"
                    englishTitle="Combo & Gift Boxes"
                    items={visibleExtraBoxes}
                    selectedUnits={selectedUnits}
                    onSelectUnit={handleSelectUnit}
                    quantityMap={quantityMap}
                    onAdd={handleAddToCart}
                    onUpdateQuantity={handleUpdateQuantity}
                  />
                </div>
              </>
            )}

            {/* Market Services (01-03) with 3D tilt depth */}
            <div className="mt-20 border-t border-hairline pt-14">
              <h3 className="font-display text-2xl font-bold tracking-tight text-ink">
                How We Serve You
              </h3>
              <div className="mt-8 grid gap-6 md:grid-cols-3">
                {MARKET_SERVICES.map((service, idx) => (
                  <Tilt3DCard
                    key={service.index}
                    maxTilt={5}
                    className={`card-3d-surface flex flex-col justify-between rounded-xl border border-t-4 border-hairline p-6 ${SERVICE_ACCENTS[idx % SERVICE_ACCENTS.length]}`}
                  >
                    <div>
                      <p className="font-mono text-xs font-semibold text-gold-deep tabular-nums">
                        {service.index}
                      </p>
                      <h4 className="mt-2.5 font-display text-xl font-bold text-ink">
                        {service.tamilTitle}
                      </h4>
                      <p className="text-xs font-medium text-ink-secondary">
                        {service.title}
                      </p>
                      <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                        {service.summary}
                      </p>
                    </div>
                    <p className="mt-6 border-t border-hairline pt-4 text-xs font-semibold text-emerald-deep">
                      {service.detail}
                    </p>
                  </Tilt3DCard>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* About Section (#about) — Royal Emerald band with Champagne Gold accents */}
        <section
          id="about"
          aria-labelledby="about-heading"
          className="scroll-mt-20 border-y-4 border-y-gold bg-gradient-to-br from-emerald-deep via-emerald-mid to-[#071a14] text-ivory"
        >
          <div className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-24">
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold tracking-wide text-gold-light">
                  About Boss Vegetable &amp; Fruit
                </p>
                <h2
                  id="about-heading"
                  className="mt-2 font-display text-3xl font-bold tracking-tight text-ivory sm:text-4xl"
                >
                  Direct from Tamil Nadu farms &amp; morning mandi.
                </h2>
              </div>
              <div className="space-y-4 text-[15px] leading-relaxed text-ivory/82 lg:col-span-7">
                <p>
                  Boss Vegetable &amp; Fruit serves crisp Ooty carrots, fresh
                  Pollachi coconuts, seasonal fruits, and farm-cut keerai bunches
                  gathered every morning from Thiruvallur, Krishnagiri,
                  Kanchipuram, Dindigul, and Erode.
                </p>
                <p>
                  Simply choose 250g, 500g, 750g, or 1kg for the vegetables and
                  fruits you need and submit your order list. Our shop confirms
                  the day’s fresh rate by phone before packing and delivery.
                </p>
              </div>
            </div>

            <div className="mt-14 border-t border-gold/25 pt-12">
              <figure className="max-w-3xl rounded-xl border border-t-4 border-t-gold border-gold/20 bg-emerald-deep/75 p-6 shadow-[0_18px_40px_rgba(0,0,0,0.3)] sm:p-8">
                <blockquote className="font-display text-xl leading-relaxed text-ivory sm:text-2xl">
                  “Finding clean murungai keerai, vallarai, and manathakkali all
                  fresh in one place saves me two morning trips every week. Their
                  small onions and country tomatoes are consistently top quality.”
                </blockquote>
                <figcaption className="mt-5 text-sm text-ivory/80">
                  <span className="font-semibold text-gold-light">Lakshmi Narayanan</span>
                  <span className="mx-2 text-gold/60" aria-hidden="true">
                    ·
                  </span>
                  Kadamalaikundu regular customer
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* Contact Section (#contact) */}
        <ContactSection cartItems={cart} />
      </main>

      {/* Royal Emerald Footer with Champagne Gold top rule */}
      <footer className="border-t-2 border-t-gold bg-emerald-deep text-ivory">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-12 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div>
            <a
              href="#home"
              className="font-display text-lg font-bold tracking-tight text-gold-light"
            >
              Boss Vegetable &amp; Fruit
            </a>
            <p className="mt-1.5 text-xs text-ivory/75">
              © 2026 Boss Vegetable &amp; Fruit · Kadamalaikundu, Theni, Tamil Nadu 625579 · PH: 6374830399 · abinaveen103@gmail.com
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-6 text-sm text-ivory/85"
          >
            <a href="#home" className="transition-colors hover:text-gold-light whitespace-nowrap">
              Home
            </a>
            <a href="#about" className="transition-colors hover:text-gold-light whitespace-nowrap">
              About
            </a>
            <a href="#services" className="transition-colors hover:text-gold-light whitespace-nowrap">
              Services
            </a>
            <a href="#contact" className="transition-colors hover:text-gold-light whitespace-nowrap">
              Contact
            </a>
          </nav>
        </div>
      </footer>

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* Non-blocking add-to-basket toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-40 flex items-center gap-4 rounded-md border border-gold/35 bg-gradient-to-r from-emerald-deep to-emerald-mid px-4 py-3 text-sm text-ivory shadow-[0_14px_32px_rgba(7,25,19,0.42)] sm:right-6 sm:bottom-6"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              setCartOpen(true);
            }}
            className="font-semibold text-gold-light underline decoration-gold-light/60 underline-offset-4 whitespace-nowrap hover:decoration-gold-light cursor-pointer"
          >
            View Basket ({cartCount})
          </button>
        </div>
      )}
    </div>
  );
}
