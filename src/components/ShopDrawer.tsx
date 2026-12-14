import React, { useState } from 'react';
import { Check, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { ProductOption, SAVOR_PRODUCTS } from '../data/savorData';

export interface CartItem {
  product: ProductOption;
  isSubscription: boolean;
  quantity: number;
}

interface ShopDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onAddItem: (product: ProductOption, isSubscription: boolean) => void;
  onUpdateQty: (productId: string, isSubscription: boolean, delta: number) => void;
  onClearCart: () => void;
}

export const ShopDrawer: React.FC<ShopDrawerProps> = ({
  open,
  onClose,
  items,
  onAddItem,
  onUpdateQty,
  onClearCart,
}) => {
  const [selectedProductId, setSelectedProductId] = useState<string>(SAVOR_PRODUCTS[0].id);
  const [purchaseType, setPurchaseType] = useState<'subscription' | 'onetime'>('subscription');
  const [orderPlaced, setOrderPlaced] = useState(false);

  if (!open) return null;

  const selectedProduct =
    SAVOR_PRODUCTS.find((p) => p.id === selectedProductId) ?? SAVOR_PRODUCTS[0];

  const subtotal = items.reduce((sum, item) => {
    const unit = item.isSubscription
      ? item.product.subscriptionPrice
      : item.product.oneTimePrice;
    return sum + unit * item.quantity;
  }, 0);

  const handleCheckout = () => {
    if (items.length === 0) return;
    setOrderPlaced(true);
    onClearCart();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-label="Savor Shopping Bag"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-[#F6F6F4] text-[#151715] h-full flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#151715]/10 bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#151715]" />
            <h2 className="font-display text-lg font-semibold tracking-tight">Your Savor Bag</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#EBEAE6] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {orderPlaced ? (
            <div className="rounded-2xl bg-white p-6 border border-[#151715]/10 space-y-3">
              <div className="w-10 h-10 rounded-full bg-[#5B6950] text-white flex items-center justify-center">
                <Check className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-semibold">Order #SV-2048 Confirmed</h3>
              <p className="text-sm text-[#5F645E] leading-relaxed">
                Your cold-pressed Savor 0.5L cartons are scheduled for chilled dispatch from our
                facility. Freshness seal and tracking details are on their way.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOrderPlaced(false);
                  onClose();
                }}
                className="mt-2 inline-flex items-center justify-center rounded-full bg-[#151715] text-white px-5 py-2.5 text-xs font-medium cursor-pointer"
              >
                Continue Exploring
              </button>
            </div>
          ) : null}

          {/* Quick Configure & Add */}
          <div className="rounded-2xl bg-white p-5 border border-[#151715]/8 space-y-4">
            <div className="flex items-baseline justify-between">
              <h3 className="font-display text-base font-semibold">Daily Green Supplement Juice</h3>
              <span className="text-xs text-[#5F645E] tabular-nums">0.5L · Cold Pressed</span>
            </div>
            <p className="text-xs text-[#5F645E] leading-relaxed">
              {selectedProduct.description}
            </p>

            {/* Pack Selector */}
            <div className="grid grid-cols-2 gap-2.5">
              {SAVOR_PRODUCTS.map((prod) => {
                const active = prod.id === selectedProductId;
                return (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => setSelectedProductId(prod.id)}
                    className={`rounded-xl p-3 text-left border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#151715] bg-[#151715] text-white'
                        : 'border-[#151715]/15 bg-[#F6F6F4] text-[#151715] hover:border-[#151715]/40'
                    }`}
                  >
                    <div className="text-xs font-semibold">{prod.packSize}</div>
                    <div
                      className={`mt-1 text-xs tabular-nums ${
                        active ? 'text-white/80' : 'text-[#5F645E]'
                      }`}
                    >
                      ${purchaseType === 'subscription' ? prod.subscriptionPrice : prod.oneTimePrice}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Cadence Toggle */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-[#EBEAE6]">
              <button
                type="button"
                onClick={() => setPurchaseType('subscription')}
                className={`py-2 px-3 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  purchaseType === 'subscription'
                    ? 'bg-white text-[#151715] shadow-xs'
                    : 'text-[#5F645E] hover:text-[#151715]'
                }`}
              >
                Subscribe · Save 15%
              </button>
              <button
                type="button"
                onClick={() => setPurchaseType('onetime')}
                className={`py-2 px-3 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  purchaseType === 'onetime'
                    ? 'bg-white text-[#151715] shadow-xs'
                    : 'text-[#5F645E] hover:text-[#151715]'
                }`}
              >
                One-Time Purchase
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setOrderPlaced(false);
                onAddItem(selectedProduct, purchaseType === 'subscription');
              }}
              className="w-full rounded-full bg-[#151715] text-white py-3 px-5 text-xs font-medium tracking-wide hover:bg-[#2B2F2B] transition-colors cursor-pointer"
            >
              Add to Bag — $
              <span className="tabular-nums">
                {purchaseType === 'subscription'
                  ? selectedProduct.subscriptionPrice
                  : selectedProduct.oneTimePrice}
              </span>
            </button>
          </div>

          {/* Bag Items */}
          <div className="space-y-3">
            <div className="text-xs font-medium text-[#5F645E] uppercase tracking-wider">
              Items in Bag ({items.reduce((a, b) => a + b.quantity, 0)})
            </div>
            {items.length === 0 ? (
              <div className="rounded-2xl bg-white/70 border border-dashed border-[#151715]/15 p-6 text-center text-sm text-[#5F645E]">
                Your bag is currently empty. Add a chilled pack above to begin your daily ritual.
              </div>
            ) : (
              items.map((item) => {
                const unitPrice = item.isSubscription
                  ? item.product.subscriptionPrice
                  : item.product.oneTimePrice;
                return (
                  <div
                    key={`${item.product.id}-${item.isSubscription ? 'sub' : 'once'}`}
                    className="rounded-2xl bg-white p-4 border border-[#151715]/8 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{item.product.name}</div>
                      <div className="text-xs text-[#5F645E] mt-0.5">
                        {item.isSubscription ? 'Monthly Chilled Delivery' : 'One-Time Order'} · $
                        <span className="tabular-nums">{unitPrice}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => onUpdateQty(item.product.id, item.isSubscription, -1)}
                        className="w-8 h-8 rounded-full border border-[#151715]/15 flex items-center justify-center hover:bg-[#EBEAE6] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-5 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => onUpdateQty(item.product.id, item.isSubscription, 1)}
                        className="w-8 h-8 rounded-full border border-[#151715]/15 flex items-center justify-center hover:bg-[#EBEAE6] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Footer Totals */}
        <div className="p-6 bg-white border-t border-[#151715]/10 space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#5F645E]">Chilled Carbon-Neutral Delivery</span>
            <span className="font-medium text-[#5B6950]">Free</span>
          </div>
          <div className="flex items-center justify-between text-base font-semibold">
            <span>Subtotal</span>
            <span className="tabular-nums">${subtotal}.00</span>
          </div>
          <button
            type="button"
            disabled={items.length === 0}
            onClick={handleCheckout}
            className="w-full rounded-full bg-[#151715] text-white py-3.5 px-6 text-xs font-medium tracking-wider uppercase disabled:opacity-40 hover:bg-[#2B2F2B] transition-colors cursor-pointer"
          >
            Complete Order
          </button>
        </div>
      </div>
    </div>
  );
};
