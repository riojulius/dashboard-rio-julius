function getRelativeDate(monthsAgo = 0, dayOfMonth = 10) {
    const now = new Date();
    const target = new Date(now.getFullYear(), now.getMonth() - monthsAgo, dayOfMonth);
    const year = target.getFullYear();
    const month = String(target.getMonth() + 1).padStart(2, '0');
    const maxDay = new Date(year, target.getMonth() + 1, 0).getDate();
    const day = String(Math.min(dayOfMonth, maxDay)).padStart(2, '0');
  
    return `${year}-${month}-${day}`;
  }
  
  export const DEFAULT_CATEGORIES = [
    { id: 'cat-gaji', name: 'Uang Jajan', type: 'income', color: '#10B981' },
    { id: 'cat-freelance', name: 'Proyek & Freelance', type: 'income', color: '#059669' },
    { id: 'cat-investasi', name: 'Dividen & Investasi', type: 'income', color: '#0D9488' },
    { id: 'cat-makan', name: 'Makan & Minum', type: 'expense', color: '#F43F5E' },
    { id: 'cat-transport', name: 'Transportasi & BBM', type: 'expense', color: '#F59E0B' },
    { id: 'cat-tagihan', name: 'Tagihan & Utilitas', type: 'expense', color: '#6366F1' },
    { id: 'cat-belanja', name: 'Belanja & Kebutuhan', type: 'expense', color: '#EC4899' },
    { id: 'cat-hiburan', name: 'Hiburan & Gaya Hidup', type: 'expense', color: '#8B5CF6' },
  ];
  
  export const INITIAL_TRANSACTIONS = [
    // Oktober 2026
    {
      id: 'trx-101',
      date: '2026-10-01',
      title: 'Uang Jajan Bulanan',
      category: 'Uang Jajan',
      type: 'income',
      paymentMethod: 'Transfer Bank',
      amount: 2500000,
      notes: 'Uang jajan awal Oktober',
    },
    {
      id: 'trx-102',
      date: '2026-10-05',
      title: 'Sewa & Listrik Kos',
      category: 'Tagihan & Utilitas',
      type: 'expense',
      paymentMethod: 'Transfer Bank',
      amount: 2400000,
      notes: 'Tagihan bulanan rutin',
    },
    {
      id: 'trx-103',
      date: '2026-10-14',
      title: 'Makan Siang & Kopi',
      category: 'Makan & Minum',
      type: 'expense',
      paymentMethod: 'QRIS',
      amount: 1450000,
      notes: 'Akumulasi makan harian',
    },
    {
      id: 'trx-104',
      date: '2026-10-20',
      title: 'Jasa Pembuatan Dashboard',
      category: 'Proyek & Freelance',
      type: 'income',
      paymentMethod: 'Transfer Bank',
      amount: 3500000,
      notes: 'Pembayaran proyek klien',
    },
    {
      id: 'trx-105',
      date: '2026-10-25',
      title: 'BBM & Transportasi',
      category: 'Transportasi & BBM',
      type: 'expense',
      paymentMethod: 'Cash',
      amount: 950000,
      notes: 'Bensin dan transportasi',
    },
  
    // November 2026
    {
      id: 'trx-201',
      date: '2026-11-01',
      title: 'Uang Jajan Bulanan',
      category: 'Uang Jajan',
      type: 'income',
      paymentMethod: 'Transfer Bank',
      amount: 2500000,
      notes: 'Uang jajan November',
    },
    {
      id: 'trx-202',
      date: '2026-11-06',
      title: 'Tagihan Internet & Listrik',
      category: 'Tagihan & Utilitas',
      type: 'expense',
      paymentMethod: 'QRIS',
      amount: 2250000,
      notes: 'Fiber internet dan token listrik',
    },
    {
      id: 'trx-203',
      date: '2026-11-12',
      title: 'Dividen Reksa Dana',
      category: 'Dividen & Investasi',
      type: 'income',
      paymentMethod: 'Transfer Bank',
      amount: 1200000,
      notes: 'Imbal hasil investasi',
    },
    {
      id: 'trx-204',
      date: '2026-11-18',
      title: 'Belanja Kebutuhan Kos',
      category: 'Belanja & Kebutuhan',
      type: 'expense',
      paymentMethod: 'QRIS',
      amount: 1350000,
      notes: 'Perlengkapan bulanan',
    },
    {
      id: 'trx-205',
      date: '2026-11-24',
      title: 'Makan & Minum',
      category: 'Makan & Minum',
      type: 'expense',
      paymentMethod: 'Cash',
      amount: 680000,
      notes: 'Konsumsi harian',
    },
  
    // Data Historis Relatif
    {
      id: 'trx-301',
      date: getRelativeDate(3, 1),
      title: 'Uang Jajan Bulanan',
      category: 'Uang Jajan',
      type: 'income',
      paymentMethod: 'Transfer Bank',
      amount: 2500000,
      notes: 'Uang jajan historis',
    },
    {
      id: 'trx-302',
      date: getRelativeDate(3, 10),
      title: 'Makan & Belanja Bulanan',
      category: 'Makan & Minum',
      type: 'expense',
      paymentMethod: 'QRIS',
      amount: 1850000,
      notes: 'Kebutuhan konsumsi',
    },
  ];