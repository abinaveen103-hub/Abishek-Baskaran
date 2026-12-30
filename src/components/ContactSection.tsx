import {useState, type FormEvent} from 'react';
import {Check, Clock, Mail, MapPin, MessageCircle, Phone, ShoppingBag} from 'lucide-react';
import {buildWhatsAppOrderUrl, MARKET_LOCATION} from '../data/marketData';
import type {CartEntry} from './CartDrawer';
import {Tilt3DCard} from './Tilt3DCard';

interface OrderErrors {
  name?: string;
  phone?: string;
}

interface OrderSubmitted {
  ref: string;
  name: string;
  phone: string;
  fulfillment: 'delivery' | 'pickup';
  address: string;
  items: CartEntry[];
}

interface ContactSectionProps {
  cartItems?: CartEntry[];
}

export function ContactSection({cartItems = []}: ContactSectionProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [fulfillment, setFulfillment] = useState<'delivery' | 'pickup'>('delivery');
  const [address, setAddress] = useState('');
  const [errors, setErrors] = useState<OrderErrors>({});
  const [submitted, setSubmitted] = useState<OrderSubmitted | null>(null);

  const handleOrderSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: OrderErrors = {};
    if (name.trim().length < 2) {
      next.name = 'Please enter your name.';
    }
    if (phone.trim().length < 10) {
      next.phone = 'Please enter a valid 10-digit mobile number.';
    }
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setErrors({});
    setSubmitted({
      ref: `BVF-${Math.floor(1000 + Math.random() * 9000)}`,
      name: name.trim(),
      phone: phone.trim(),
      fulfillment,
      address:
        fulfillment === 'delivery'
          ? address.trim() || 'Kadamalaikundu, Theni, Tamil Nadu 625579'
          : 'Kadamalaikundu, Theni, Tamil Nadu 625579 (Store Pickup)',
      items: [...cartItems],
    });
  };

  const buildOrderMessage = (order: OrderSubmitted): string => {
    const lines = [
      `*புதிய ஆர்டர் - Boss Vegetable & Fruit*`,
      `Order ID: #${order.ref}`,
      `பெயர் / Name: ${order.name}`,
      `மொபைல் / Mobile: ${order.phone}`,
      `முறை / Method: ${order.fulfillment === 'delivery' ? 'Home Delivery' : 'Store Pickup'}`,
      `முகவரி / Address: ${order.address}`,
    ];
    if (order.items.length > 0) {
      lines.push('');
      lines.push('*கூடை பொருட்கள்:*');
      order.items.forEach((entry, index) => {
        lines.push(
          `${index + 1}. ${entry.item.tamilName} (${entry.item.name}) - ${entry.selectedUnit} × ${entry.quantity}`,
        );
      });
    }
    return lines.join('\n');
  };

  const whatsappOrderHref = submitted
    ? buildWhatsAppOrderUrl(buildOrderMessage(submitted))
    : buildWhatsAppOrderUrl('வணக்கம்! Boss Vegetable & Fruit ஆர்டர் செய்ய விரும்புகிறேன்.');

  const mailtoOrderHref = submitted
    ? `mailto:${MARKET_LOCATION.email}?subject=${encodeURIComponent(
        `Order ${submitted.ref} - ${submitted.name}`,
      )}&body=${encodeURIComponent(buildOrderMessage(submitted))}`
    : `mailto:${MARKET_LOCATION.email}`;

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-20 border-t border-hairline bg-canvas"
    >
      <div className="mx-auto max-w-6xl px-6 py-20 lg:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left column: Store info cards */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wide text-gold-deep">
              Contact &amp; Store Location
            </p>
            <h2
              id="contact-heading"
              className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl"
            >
              Visit, call, or place an order
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-secondary">
              Walk in for fresh morning keerai, vegetables, and seasonal fruits, or
              write your list inside the Order Box.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-4 rounded-xl border border-hairline bg-white p-5 shadow-xs">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-emerald-soft text-emerald-deep">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-ink">
                    Shop Address
                  </h3>
                  <p className="mt-1 text-sm text-ink-secondary">
                    {MARKET_LOCATION.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-xl border border-hairline bg-white p-5 shadow-xs">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-gold-soft text-gold-deep">
                  <Phone className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-base font-bold text-ink">
                    Phone &amp; Email
                  </h3>
                  <a
                    href={`tel:${MARKET_LOCATION.phone.replace(/[^\d+]/g, '')}`}
                    className="mt-1 block font-mono text-base font-semibold text-emerald-deep underline decoration-gold/70 underline-offset-4 hover:decoration-emerald-deep tabular-nums"
                  >
                    {MARKET_LOCATION.phone}
                  </a>
                  <a
                    href={buildWhatsAppOrderUrl('வணக்கம்! Boss Vegetable & Fruit ஆர்டர் செய்ய விரும்புகிறேன்.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-deep hover:text-gold-deep"
                  >
                    <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>WhatsApp: {MARKET_LOCATION.phone}</span>
                  </a>
                  <a
                    href={`mailto:${MARKET_LOCATION.email}`}
                    className="mt-1 flex items-center gap-1.5 text-sm text-ink-secondary hover:text-emerald-deep break-all"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{MARKET_LOCATION.email}</span>
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-xl border border-hairline bg-white p-5 shadow-xs">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-mist text-emerald-deep">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="flex-1">
                  <h3 className="font-display text-base font-bold text-ink">
                    Opening Hours
                  </h3>
                  <dl className="mt-2 space-y-1.5 text-sm">
                    {MARKET_LOCATION.hours.map((entry) => (
                      <div
                        key={entry.days}
                        className="flex items-baseline justify-between gap-3"
                      >
                        <dt className="text-ink-secondary">{entry.days}</dt>
                        <dd className="font-mono text-xs font-semibold text-ink tabular-nums">
                          {entry.time}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Quick Order Box */}
          <div className="lg:col-span-7">
            <Tilt3DCard
              maxTilt={3}
              className="card-3d-surface overflow-hidden rounded-xl border border-t-4 border-t-gold border-hairline bg-white"
            >
              <div className="flex items-center justify-between border-b border-hairline bg-emerald-deep px-6 py-4 sm:px-8">
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="h-5 w-5 text-gold-light" aria-hidden="true" />
                  <h3 className="font-display text-xl font-bold text-ivory">
                    Order Box · ஆர்டர் பெட்டி
                  </h3>
                </div>
                <span className="text-xs font-medium text-gold-light/90">
                  Fast daily order
                </span>
              </div>

              {submitted ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="p-6 sm:p-8"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-emerald-soft text-emerald-deep">
                    <Check className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h4 className="mt-4 font-display text-2xl font-bold text-ink">
                    Order #{submitted.ref} Ready
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    நன்றி, {submitted.name}. உங்கள் ஆர்டர் பட்டியல் தயாராக
                    உள்ளது. நாங்கள் {submitted.phone} என்ற எண்ணிற்கு அழைத்து
                    உறுதிப்படுத்துவோம்.
                  </p>

                  <dl className="mt-5 divide-y divide-hairline border-y border-hairline text-sm">
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="text-ink-secondary">Method</dt>
                      <dd className="font-medium text-ink">
                        {submitted.fulfillment === 'delivery'
                          ? 'Home Delivery'
                          : 'Store Pickup'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-2.5">
                      <dt className="text-ink-secondary">Address</dt>
                      <dd className="text-right text-ink">{submitted.address}</dd>
                    </div>
                  </dl>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <a
                      href={whatsappOrderHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-3d-emerald inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold text-ivory whitespace-nowrap"
                    >
                      <MessageCircle className="h-4 w-4 text-gold-light" aria-hidden="true" />
                      Send Order on WhatsApp
                    </a>
                    <a
                      href={mailtoOrderHref}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-hairline-strong bg-canvas px-4 py-2.5 text-sm font-medium text-ink hover:bg-mist whitespace-nowrap"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      Email
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(null);
                        setName('');
                        setPhone('');
                        setAddress('');
                      }}
                      className="inline-flex min-h-11 items-center justify-center rounded-md border border-hairline-strong bg-white px-4 py-2.5 text-sm font-medium text-ink hover:bg-mist cursor-pointer"
                    >
                      New Order
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleOrderSubmit}
                  noValidate
                  className="space-y-5 p-6 sm:p-8"
                >
                  <div className="grid grid-cols-2 gap-1 rounded-md bg-surface-muted p-1">
                    <button
                      type="button"
                      onClick={() => setFulfillment('delivery')}
                      className={`min-h-9 rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        fulfillment === 'delivery'
                          ? 'bg-emerald-deep text-ivory shadow-xs'
                          : 'text-ink-secondary hover:text-ink'
                      }`}
                    >
                      Home Delivery
                    </button>
                    <button
                      type="button"
                      onClick={() => setFulfillment('pickup')}
                      className={`min-h-9 rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        fulfillment === 'pickup'
                          ? 'bg-emerald-deep text-ivory shadow-xs'
                          : 'text-ink-secondary hover:text-ink'
                      }`}
                    >
                      Store Pickup
                    </button>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="order-box-name"
                        className="block text-sm font-medium text-ink"
                      >
                        Name / பெயர்
                      </label>
                      <input
                        id="order-box-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) {
                            setErrors((prev) => ({...prev, name: undefined}));
                          }
                        }}
                        placeholder="Naveen"
                        className={`mt-1.5 w-full rounded-md border bg-canvas/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-tertiary/70 focus:border-emerald-deep ${
                          errors.name ? 'border-red-700' : 'border-hairline-strong'
                        }`}
                      />
                      {errors.name && (
                        <p className="mt-1 text-xs text-red-700">{errors.name}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="order-box-phone"
                        className="block text-sm font-medium text-ink"
                      >
                        Mobile Number / எண்
                      </label>
                      <input
                        id="order-box-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone) {
                            setErrors((prev) => ({...prev, phone: undefined}));
                          }
                        }}
                        placeholder="6374830399"
                        className={`mt-1.5 w-full rounded-md border bg-canvas/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-tertiary/70 focus:border-emerald-deep ${
                          errors.phone ? 'border-red-700' : 'border-hairline-strong'
                        }`}
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs text-red-700">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  {fulfillment === 'delivery' && (
                    <div>
                      <label
                        htmlFor="order-box-address"
                        className="block text-sm font-medium text-ink"
                      >
                        Delivery Address / முகவரி
                      </label>
                      <input
                        id="order-box-address"
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Door no., Street, Kadamalaikundu, Theni 625579"
                        className="mt-1.5 w-full rounded-md border border-hairline-strong bg-canvas/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-tertiary/70 focus:border-emerald-deep"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <button
                      type="submit"
                      className="btn-3d-gold inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-6 py-2.5 text-sm font-semibold text-emerald-deep whitespace-nowrap cursor-pointer"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Place Order on WhatsApp
                    </button>
                    <p className="text-xs text-ink-tertiary">
                      WhatsApp: {MARKET_LOCATION.phone}
                    </p>
                  </div>
                </form>
              )}
            </Tilt3DCard>
          </div>
        </div>
      </div>
    </section>
  );
}
