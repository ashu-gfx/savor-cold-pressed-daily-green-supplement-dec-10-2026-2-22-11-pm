import React, { useState } from 'react';
import { Package, User, X } from 'lucide-react';

interface AccountModalProps {
  open: boolean;
  onClose: () => void;
  onOpenShop: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({ open, onClose, onOpenShop }) => {
  const [tab, setTab] = useState<'profile' | 'orders'>('profile');

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label="Savor Member Account"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-[24px] bg-[#F6F6F4] text-[#151715] p-6 sm:p-7 shadow-2xl space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <User className="w-4 h-4" />
            <h2 className="font-display text-lg font-semibold">Member Account</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#EBEAE6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="inline-flex gap-1 p-1 rounded-full bg-[#EBEAE6]">
          <button
            type="button"
            onClick={() => setTab('profile')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
              tab === 'profile' ? 'bg-white text-[#151715]' : 'text-[#5F645E]'
            }`}
          >
            Ritual Profile
          </button>
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
              tab === 'orders' ? 'bg-white text-[#151715]' : 'text-[#5F645E]'
            }`}
          >
            Recent Orders
          </button>
        </div>

        {tab === 'profile' ? (
          <div className="rounded-2xl bg-white p-5 border border-[#151715]/8 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">Sarah Jenkins</div>
                <div className="text-xs text-[#5F645E]">Daily Green Ritual Member · Since 2025</div>
              </div>
              <span className="text-xs font-medium text-[#5B6950]">Active Plan</span>
            </div>
            <div className="pt-3 border-t border-[#151715]/10 grid grid-cols-2 gap-4 text-xs">
              <div>
                <div className="text-[#5F645E]">Next Chilled Dispatch</div>
                <div className="font-medium mt-0.5 tabular-nums">Dec 18, 2026</div>
              </div>
              <div>
                <div className="text-[#5F645E]">Cartons Recycled</div>
                <div className="font-medium mt-0.5 tabular-nums">72 × 0.5L FSC®</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-white p-5 border border-[#151715]/8 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2.5">
                <Package className="w-4 h-4 text-[#5B6950]" />
                <span className="font-medium">Savor Daily Green — 24 Pack</span>
              </div>
              <span className="tabular-nums font-medium">$82.00</span>
            </div>
            <div className="text-xs text-[#5F645E]">
              Order #SV-1934 · Delivered Dec 02, 2026 · Chilled Carbon-Neutral
            </div>
          </div>
        )}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenShop();
            }}
            className="rounded-full bg-[#151715] text-white px-5 py-2.5 text-xs font-medium cursor-pointer"
          >
            Manage Pack in Bag
          </button>
        </div>
      </div>
    </div>
  );
};
