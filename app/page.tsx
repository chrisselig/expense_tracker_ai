'use client';

import { useExpenses } from './hooks/useExpenses';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';

export default function Home() {
  const { expenses, isLoaded, addExpense, updateExpense, deleteExpense } = useExpenses();

  return (
    <>
      <Navbar onAddExpense={addExpense} />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <Dashboard
          expenses={expenses}
          isLoaded={isLoaded}
          onUpdate={updateExpense}
          onDelete={deleteExpense}
        />
      </main>
    </>
  );
}
