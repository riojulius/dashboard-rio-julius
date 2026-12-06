import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { DEFAULT_CATEGORIES, INITIAL_TRANSACTIONS } from '../data/initialData';

const STORAGE_KEYS = {
  TRANSACTIONS: 'finora_transactions_v1',
  CATEGORIES: 'finora_categories_v1',
  PROFILE: 'finora_profile_v1',
};

const DEFAULT_PROFILE = {
  name: 'Rio Julius',
  role: 'Personal Finance',
  currency: 'IDR',
};

const DEFAULT_PAYMENT_METHOD = 'QRIS';

const FALLBACK_CATEGORY_COLORS = [
  '#F43F5E',
  '#F59E0B',
  '#6366F1',
  '#EC4899',
  '#8B5CF6',
  '#0EA5E9',
];

const FinanceContext = createContext(null);

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan error kuota penyimpanan
  }
}

function parseDateSafe(dateString) {
  if (!dateString) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateString).trim());
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  const d = new Date(dateString);
  return Number.isNaN(d.getTime()) ? null : d;
}

function sortByDate(items, direction = 'desc') {
  const factor = direction === 'asc' ? 1 : -1;
  return [...items].sort((a, b) => {
    const da = parseDateSafe(a.date);
    const db = parseDateSafe(b.date);
    const ta = da ? da.getTime() : 0;
    const tb = db ? db.getTime() : 0;
    return (ta - tb) * factor;
  });
}

function normalizePeriodFilter(periodFilter) {
  return periodFilter === 'november' ? 'november' : 'october';
}

function normalizePaymentMethod(method) {
  const clean = String(method || '').trim();
  if (!clean) return DEFAULT_PAYMENT_METHOD;
  return clean;
}

function getPeriodRange(periodFilter, year = new Date().getFullYear()) {
  const normalized = normalizePeriodFilter(periodFilter);

  if (normalized === 'october') {
    return {
      monthIndex: 9,
      start: new Date(year, 9, 1, 0, 0, 0, 0),
      end: new Date(year, 9, 31, 23, 59, 59, 999),
      prevStart: new Date(year, 8, 1, 0, 0, 0, 0),
      prevEnd: new Date(year, 8, 30, 23, 59, 59, 999),
    };
  }

  return {
    monthIndex: 10,
    start: new Date(year, 10, 1, 0, 0, 0, 0),
    end: new Date(year, 10, 30, 23, 59, 59, 999),
    prevStart: new Date(year, 9, 1, 0, 0, 0, 0),
    prevEnd: new Date(year, 9, 31, 23, 59, 59, 999),
  };
}

function sumByType(items, type) {
  return items
    .filter((item) => item.type === type)
    .reduce((acc, item) => acc + Number(item.amount || 0), 0);
}

function calcChangePercent(currentVal, prevVal) {
  if (!prevVal || prevVal === 0) {
    return currentVal > 0 ? 100 : 0;
  }
  return Number((((currentVal - prevVal) / Math.abs(prevVal)) * 100).toFixed(1));
}

export function FinanceProvider({ children }) {
  const [transactions, setTransactions] = useState(() =>
    loadFromStorage(STORAGE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS)
  );
  const [categories, setCategories] = useState(() =>
    loadFromStorage(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES)
  );
  const [profile, setProfile] = useState(() =>
    loadFromStorage(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE)
  );
  const [periodFilter, setPeriodFilterState] = useState('october');

  const setPeriodFilter = (nextPeriod) => {
    setPeriodFilterState(normalizePeriodFilter(nextPeriod));
  };

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.TRANSACTIONS, transactions);
  }, [transactions]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CATEGORIES, categories);
  }, [categories]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.PROFILE, profile);
  }, [profile]);

  const addTransaction = (newTrx) => {
    const item = {
      ...newTrx,
      id: `trx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      paymentMethod: normalizePaymentMethod(newTrx.paymentMethod),
      amount: Math.max(0, Number(newTrx.amount) || 0),
    };
    setTransactions((prev) => [item, ...prev]);
    return item;
  };

  const updateTransaction = (id, updatedFields) => {
    setTransactions((prev) =>
      prev.map((trx) => {
        if (trx.id !== id) return trx;
        const nextAmount =
          updatedFields.amount !== undefined
            ? Math.max(0, Number(updatedFields.amount) || 0)
            : trx.amount;
        const nextPaymentMethod =
          updatedFields.paymentMethod !== undefined
            ? normalizePaymentMethod(updatedFields.paymentMethod)
            : normalizePaymentMethod(trx.paymentMethod);

        return {
          ...trx,
          ...updatedFields,
          paymentMethod: nextPaymentMethod,
          amount: nextAmount,
        };
      })
    );
  };

  const deleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((trx) => trx.id !== id));
  };

  const addCategory = (category) => {
    const cleanName = category?.name?.trim();
    if (!cleanName) return;

    const exists = categories.some(
      (c) =>
        c.name.toLowerCase() === cleanName.toLowerCase() &&
        c.type === category.type
    );
    if (exists) return;

    const newCat = {
      id: `cat-${Date.now()}`,
      name: cleanName,
      type: category.type,
      color: category.color || (category.type === 'income' ? '#10B981' : '#F43F5E'),
    };
    setCategories((prev) => [...prev, newCat]);
  };

  const deleteCategory = (id) => {
    setCategories((prev) => prev.filter((cat) => cat.id !== id));
  };

  const resetToDefaultData = () => {
    setTransactions(INITIAL_TRANSACTIONS);
    setCategories(DEFAULT_CATEGORIES);
    setPeriodFilterState('october');
  };

  const clearAllData = () => {
    setTransactions([]);
  };

  const sortedTransactions = useMemo(
    () => sortByDate(transactions, 'desc'),
    [transactions]
  );

  const filteredTransactions = useMemo(() => {
    const range = getPeriodRange(periodFilter);
    return sortedTransactions.filter((trx) => {
      const d = parseDateSafe(trx.date);
      return d && d >= range.start && d <= range.end;
    });
  }, [sortedTransactions, periodFilter]);

  const summary = useMemo(() => {
    const totalIncome = sumByType(filteredTransactions, 'income');
    const totalExpense = sumByType(filteredTransactions, 'expense');
    const netBalance = totalIncome - totalExpense;
    const totalCount = filteredTransactions.length;

    const overallIncome = sumByType(transactions, 'income');
    const overallExpense = sumByType(transactions, 'expense');
    const overallBalance = overallIncome - overallExpense;

    const range = getPeriodRange(periodFilter);
    const prevTrx = transactions.filter((t) => {
      const d = parseDateSafe(t.date);
      return d && d >= range.prevStart && d <= range.prevEnd;
    });

    const prevIncome = sumByType(prevTrx, 'income');
    const prevExpense = sumByType(prevTrx, 'expense');
    const prevCount = prevTrx.length;
    const prevNet = prevIncome - prevExpense;

    return {
      totalIncome,
      totalExpense,
      netBalance,
      overallBalance,
      totalCount,
      incomeChange: calcChangePercent(totalIncome, prevIncome),
      expenseChange: calcChangePercent(totalExpense, prevExpense),
      balanceChange: calcChangePercent(netBalance, prevNet),
      countChange: calcChangePercent(totalCount, prevCount),
    };
  }, [filteredTransactions, transactions, periodFilter]);

  const monthlySeries = useMemo(() => {
    const map = new Map();
    const ascTrx = sortByDate(filteredTransactions, 'asc');

    for (const trx of ascTrx) {
      const d = parseDateSafe(trx.date);
      if (!d) continue;

      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('id-ID', {
        month: 'short',
        year: '2-digit',
      });

      if (!map.has(key)) {
        map.set(key, {
          key,
          month: label,
          income: 0,
          expense: 0,
          cashflow: 0,
          balance: 0,
        });
      }

      const entry = map.get(key);
      const amt = Number(trx.amount || 0);
      if (trx.type === 'income') {
        entry.income += amt;
      } else {
        entry.expense += amt;
      }
      entry.cashflow = entry.income - entry.expense;
    }

    let runningBalance = 0;
    return Array.from(map.values()).map((item) => {
      runningBalance += item.cashflow;
      return {
        ...item,
        balance: runningBalance,
      };
    });
  }, [filteredTransactions]);

  // Agregasi saldo kumulatif harian untuk bulan Oktober atau November terpilih
  const dailyBalanceSeries = useMemo(() => {
    const year = new Date().getFullYear();
    const { monthIndex, start } = getPeriodRange(periodFilter, year);
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const monthShort = new Date(year, monthIndex, 1).toLocaleDateString('id-ID', {
      month: 'short',
    });

    // Saldo akumulatif sebelum tanggal 1 bulan terpilih
    let runningBalance = 0;
    const dailyNetMap = new Map();

    for (const trx of transactions) {
      const d = parseDateSafe(trx.date);
      if (!d) continue;

      const amt = Number(trx.amount || 0);
      const delta = trx.type === 'income' ? amt : -amt;

      if (d < start) {
        runningBalance += delta;
      } else if (d.getFullYear() === year && d.getMonth() === monthIndex) {
        const day = d.getDate();
        dailyNetMap.set(day, (dailyNetMap.get(day) || 0) + delta);
      }
    }

    const series = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const net = dailyNetMap.get(day) || 0;
      runningBalance += net;
      series.push({
        day,
        dateLabel: `${day} ${monthShort}`,
        net,
        balance: runningBalance,
      });
    }

    return series;
  }, [transactions, periodFilter]);

  const expenseByCategory = useMemo(() => {
    const catColorMap = new Map(categories.map((c) => [c.name, c.color]));
    const totals = new Map();

    filteredTransactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const catName = t.category || 'Lainnya';
        totals.set(catName, (totals.get(catName) || 0) + Number(t.amount || 0));
      });

    return Array.from(totals.entries())
      .map(([name, value], idx) => ({
        name,
        value,
        color:
          catColorMap.get(name) ||
          FALLBACK_CATEGORY_COLORS[idx % FALLBACK_CATEGORY_COLORS.length],
      }))
      .sort((a, b) => b.value - a.value);
  }, [filteredTransactions, categories]);

  const paymentMethodSummary = useMemo(() => {
    const totals = new Map();

    filteredTransactions.forEach((t) => {
      const method = normalizePaymentMethod(t.paymentMethod);
      totals.set(method, (totals.get(method) || 0) + Number(t.amount || 0));
    });

    return Array.from(totals.entries())
      .map(([method, amount]) => ({ method, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [filteredTransactions]);

  const value = {
    transactions: sortedTransactions,
    filteredTransactions,
    categories,
    profile,
    setProfile,
    periodFilter,
    setPeriodFilter,
    summary,
    monthlySeries,
    dailyBalanceSeries,
    expenseByCategory,
    paymentMethodSummary,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addCategory,
    deleteCategory,
    resetToDefaultData,
    clearAllData,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinance harus digunakan di dalam FinanceProvider');
  }
  return ctx;
}