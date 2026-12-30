import {useEffect, useState, type FormEvent} from 'react';
import {Check, MessageCircle, Minus, Plus, ShoppingBag, Trash2, X} from 'lucide-react';
import {buildWhatsAppOrderUrl, type ProduceItem} from '../data/marketData';

export interface CartEntry {
  key: string;
  item: ProduceItem;
  selectedUnit: string;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartEntry[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

type CheckoutStep = 'basket' | 'checkout' | 'confirmed';
type FulfillmentMethod = 'delivery' | 'pickup';
type PaymentMethod = 'cod' | 'upi';

interface OrderConfirmation {
  orderNumber: string;
  customerName: string;
  phone: string;
  fulfillment: FulfillmentMethod;
  payment: PaymentMethod;
  address: string;
  itemCount: number;
  orderedItems: CartEntry[];
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<CheckoutStep>('basket');
  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>('delivery');
  const [payment, setPayment] = useState<PaymentMethod>('upi');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (open && step === 'confirmed' && items.length > 0) {
      setStep('basket');
      setConfirmation(null);
    }
  }, [open, items.length, step]);

  if (!open) {
    return null;
  }

  const itemCount = items.reduce((sum, entry) => sum + entry.quantity, 0);

  const handleCheckoutSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (phone.trim().length < 10) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (fulfillment === 'delivery' && address.trim().length < 6) {
      setErrorMsg('Please enter your street address and area for delivery.');
      return;
    }
    if (fulfillment === 'delivery' && pinCode.trim().length > 0 && !/^\d{6}$/.test(pinCode.trim())) {
      setErrorMsg('Please enter a valid 6-digit PIN code (e.g. 625579).');
      return;
    }

    const orderNum = `BVF-${Math.floor(1000 + Math.random() * 9000)}`;
    setConfirmation({
      orderNumber: orderNum,
      customerName: name.trim(),
      phone: phone.trim(),
      fulfillment,
      payment,
      address:
        fulfillment === 'delivery'
          ? `${address.trim()}${pinCode.trim() ? ` - ${pinCode.trim()}` : ''}`
          : 'Kadamalaikundu, Theni, Tamil Nadu 625579 (Store Pickup)',
      itemCount,
      orderedItems: [...items],
    });
    setErrorMsg('');
    setStep('confirmed');
    onClearCart();
  };

  const buildCartWhatsAppMessage = (order: OrderConfirmation): string => {
    const lines = [
      `*புதிய ஆர்டர் - Boss Vegetable & Fruit*`,
      `Order ID: #${order.orderNumber}`,
      `பெயர் / Name: ${order.customerName}`,
      `மொபைல் / Mobile: ${order.phone}`,
      `முறை / Method: ${order.fulfillment === 'delivery' ? 'Home Delivery' : 'Store Pickup'}`,
      `முகவரி / Address: ${order.address}`,
      `பணம் / Payment: ${order.payment === 'upi' ? 'UPI (GPay / PhonePe)' : 'Cash on Delivery'}`,
      '',
      `*ஆர்டர் பொருட்கள் (${order.itemCount}):*`,
      ...order.orderedItems.map(
        (entry, index) =>
          `${index + 1}. ${entry.item.tamilName} (${entry.item.name}) - ${entry.selectedUnit} × ${entry.quantity}`,
      ),
    ];
    return lines.join('\n');
  };

  const handleCloseReset = () => {
    if (step === 'confirmed') {
      setStep('basket');
      setConfirmation(null);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <button
        type="button"
        aria-label="Close shopping basket"
        onClick={handleCloseReset}
        className="fixed inset-0 bg-ink/40 backdrop-blur-[2px] cursor-pointer"
      />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-hairline bg-canvas">
        {/* Drawer header */}
        <div className="flex items-center justify-between border-b border-hairline bg-canvas px-6 py-4">
          <div className="flex items-center gap-2">
            <h2
              id="cart-drawer-title"
              className="font-display text-xl font-semibold text-ink"
            >
              {step === 'basket' && 'Your Basket'}
              {step === 'checkout' && 'Order Details'}
              {step === 'confirmed' && 'Order List Sent'}
            </h2>
            {step === 'basket' && itemCount > 0 && (
              <span className="text-sm text-ink-tertiary tabular-nums">
                ({itemCount})
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleCloseReset}
            aria-label="Close basket"
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-hairline bg-surface text-ink transition-colors hover:bg-surface-muted cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        {step === 'confirmed' && confirmation ? (
          <div className="flex-1 overflow-y-auto px-6 py-8">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-sm bg-market-soft text-market">
              <Check className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-display text-2xl font-semibold text-ink">
              Order #{confirmation.orderNumber} Confirmed
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              நன்றி, {confirmation.customerName}. உங்கள் காய்கறி, பழம், கீரை
              பட்டியல் பெறப்பட்டது. இன்றைய விலை விவரத்தை கடை சார்பில் அழைத்து
              உறுதிப்படுத்துவோம்.
            </p>

            <dl className="mt-6 divide-y divide-hairline border-y border-hairline text-sm">
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-ink-secondary">Method</dt>
                <dd className="font-medium text-ink">
                  {confirmation.fulfillment === 'delivery'
                    ? 'Same-day delivery'
                    : 'In-store pickup'}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-ink-secondary">Payment</dt>
                <dd className="font-medium text-ink">
                  {confirmation.payment === 'upi'
                    ? 'UPI on delivery / pickup'
                    : 'Cash on delivery'}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-ink-secondary">Address</dt>
                <dd className="text-right text-ink">{confirmation.address}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-ink-secondary">Mobile</dt>
                <dd className="text-ink tabular-nums">{confirmation.phone}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-ink-secondary">Total entries</dt>
                <dd className="text-ink tabular-nums">{confirmation.itemCount}</dd>
              </div>
            </dl>

            <div className="mt-8 space-y-3">
              <a
                href={buildWhatsAppOrderUrl(buildCartWhatsAppMessage(confirmation))}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-3d-emerald inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold text-ivory cursor-pointer"
              >
                <MessageCircle className="h-4 w-4 text-gold-light" aria-hidden="true" />
                Send Order on WhatsApp
              </a>
              <button
                type="button"
                onClick={handleCloseReset}
                className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-hairline-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-mist cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-sm border border-hairline bg-surface text-ink-tertiary">
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-ink">
              உங்கள் கூடை காலியாக உள்ளது
            </h3>
            <p className="mt-2 max-w-xs text-sm text-ink-secondary">
              Select 250g, 500g, 750g, or 1kg for vegetables and fruits, or pick
              fresh keerai bunches to build your order list.
            </p>
            <button
              type="button"
              onClick={handleCloseReset}
              className="mt-6 inline-flex min-h-10 items-center justify-center rounded-sm border border-hairline-strong bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-surface-muted cursor-pointer"
            >
              Browse Catalog
            </button>
          </div>
        ) : step === 'basket' ? (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <ul className="divide-y divide-hairline">
                {items.map(({key, item, selectedUnit, quantity}) => (
                  <li key={key} className="flex gap-4 py-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-semibold text-ink">
                            {item.tamilName}
                          </h3>
                          <p className="text-xs text-ink-secondary">
                            {item.name}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(key)}
                          aria-label={`Remove ${item.tamilName}`}
                          className="text-ink-tertiary transition-colors hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-ink-tertiary">
                        {selectedUnit}
                      </p>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-sm border border-hairline bg-surface">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(key, -1)}
                            aria-label={`Decrease quantity of ${item.tamilName}`}
                            className="inline-flex h-8 w-8 items-center justify-center text-ink transition-colors hover:bg-surface-muted cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="min-w-8 text-center font-mono text-xs font-medium text-ink tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(key, 1)}
                            aria-label={`Increase quantity of ${item.tamilName}`}
                            className="inline-flex h-8 w-8 items-center justify-center text-ink transition-colors hover:bg-surface-muted cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <p className="font-mono text-xs font-medium text-ink-secondary tabular-nums">
                          {quantity} × {selectedUnit}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-hairline bg-surface px-6 py-5">
              <div className="flex justify-between text-sm text-ink-secondary">
                <span>Total items in list</span>
                <span className="font-mono font-medium text-ink tabular-nums">
                  {itemCount}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="btn-3d-gold mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-md px-5 py-2.5 text-sm font-semibold text-emerald-deep cursor-pointer"
              >
                Send Order List
              </button>
            </div>
          </>
        ) : (
          <form
            onSubmit={handleCheckoutSubmit}
            noValidate
            className="flex flex-1 flex-col overflow-y-auto"
          >
            <div className="flex-1 space-y-5 px-6 py-6">
              <div className="grid grid-cols-2 gap-1 rounded-sm bg-surface-muted p-1">
                <button
                  type="button"
                  onClick={() => setFulfillment('delivery')}
                  className={`min-h-9 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    fulfillment === 'delivery'
                      ? 'bg-surface text-ink shadow-xs'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  Home Delivery
                </button>
                <button
                  type="button"
                  onClick={() => setFulfillment('pickup')}
                  className={`min-h-9 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    fulfillment === 'pickup'
                      ? 'bg-surface text-ink shadow-xs'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  Store Pickup
                </button>
              </div>

              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-sm font-medium text-ink"
                >
                  Full name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Karthik Sundaram"
                  className="mt-1.5 w-full rounded-sm border border-hairline-strong bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-tertiary/70 focus:border-market"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-sm font-medium text-ink"
                >
                  Mobile number
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="6374830399"
                  className="mt-1.5 w-full rounded-sm border border-hairline-strong bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-tertiary/70 focus:border-market"
                />
              </div>

              {fulfillment === 'delivery' && (
                <>
                  <div>
                    <label
                      htmlFor="checkout-address"
                      className="block text-sm font-medium text-ink"
                    >
                      House no., street &amp; area
                    </label>
                    <input
                      id="checkout-address"
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Door no., Street, Kadamalaikundu, Theni"
                      className="mt-1.5 w-full rounded-sm border border-hairline-strong bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-tertiary/70 focus:border-market"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="checkout-pin"
                      className="block text-sm font-medium text-ink"
                    >
                      PIN code
                    </label>
                    <input
                      id="checkout-pin"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value)}
                      placeholder="625579"
                      className="mt-1.5 w-full rounded-sm border border-hairline-strong bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-tertiary/70 focus:border-market"
                    />
                  </div>
                </>
              )}

              <fieldset>
                <legend className="text-sm font-medium text-ink">
                  Payment method
                </legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPayment('upi')}
                    className={`min-h-10 rounded-sm border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      payment === 'upi'
                        ? 'border-market bg-market-soft text-market'
                        : 'border-hairline-strong bg-surface text-ink-secondary hover:text-ink'
                    }`}
                  >
                    UPI (GPay / PhonePe)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayment('cod')}
                    className={`min-h-10 rounded-sm border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      payment === 'cod'
                        ? 'border-market bg-market-soft text-market'
                        : 'border-hairline-strong bg-surface text-ink-secondary hover:text-ink'
                    }`}
                  >
                    Cash on Delivery
                  </button>
                </div>
              </fieldset>

              {errorMsg && (
                <p role="alert" className="text-xs font-medium text-red-700">
                  {errorMsg}
                </p>
              )}
            </div>

            <div className="border-t border-hairline bg-surface px-6 py-5">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setStep('basket');
                  }}
                  className="inline-flex min-h-11 items-center justify-center rounded-sm border border-hairline-strong bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-muted cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="btn-3d-gold inline-flex min-h-11 flex-1 items-center justify-center rounded-md px-5 py-2.5 text-sm font-semibold text-emerald-deep cursor-pointer"
                >
                  Confirm &amp; WhatsApp
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
