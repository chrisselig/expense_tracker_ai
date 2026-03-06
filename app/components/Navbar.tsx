'use client';

import { useState } from 'react';
import { Plus, Wallet } from 'lucide-react';
import { Modal } from './ui/Modal';
import { ExpenseForm } from './ExpenseForm';
import type { ExpenseFormData } from '../lib/types';

interface NavbarProps {
  onAddExpense: (data: ExpenseFormData) => void;
}

export function Navbar({ onAddExpense }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 bg-indigo-600 rounded-lg text-white">
              <Wallet size={16} />
            </span>
            <span className="font-semibold text-gray-900 text-sm">ExpenseTracker</span>
          </div>
          <button
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition shadow-sm"
          >
            <Plus size={15} />
            Add Expense
          </button>
        </div>
      </header>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Add New Expense">
        <ExpenseForm
          onSubmit={(data) => {
            onAddExpense(data);
            setIsOpen(false);
          }}
          onCancel={() => setIsOpen(false)}
        />
      </Modal>
    </>
  );
}
