function getNextMonthLabel(lastDateObj, step = 1) {
    const base = lastDateObj instanceof Date && !Number.isNaN(lastDateObj.getTime())
      ? lastDateObj
      : new Date();
    const next = new Date(base.getFullYear(), base.getMonth() + step, 1);
    return next.toLocaleDateString('id-ID', {
      month: 'short',
      year: '2-digit',
    });
  }
  
  function averageLastN(series, field, n) {
    if (!Array.isArray(series) || series.length === 0) return 0;
    const effectiveN = Math.min(Math.max(1, n), series.length);
    const slice = series.slice(-effectiveN);
    const sum = slice.reduce((acc, item) => acc + Number(item[field] || 0), 0);
    return Math.round(sum / effectiveN);
  }
  
  /**
   * Menghitung prediksi Moving Average berdasarkan data bulanan aktual.
   * @param {Array} monthlySeries - array { key, month, income, expense, cashflow, balance }
   * @param {number} windowSize - jumlah bulan historis untuk rata-rata bergerak (default 3)
   * @param {number} horizonMonths - jumlah bulan ke depan yang diproyeksikan (default 2)
   */
  export function calculateMovingAverageForecast(
    monthlySeries = [],
    windowSize = 3,
    horizonMonths = 2
  ) {
    const safeWindow = Math.max(1, Number(windowSize) || 3);
    const safeHorizon = Math.max(1, Math.min(6, Number(horizonMonths) || 2));
  
    if (!Array.isArray(monthlySeries) || monthlySeries.length === 0) {
      return {
        hasEnoughData: false,
        windowUsed: 0,
        nextMonthIncome: 0,
        nextMonthExpense: 0,
        nextMonthCashflow: 0,
        forecastRows: [],
        chartData: [],
        explanation:
          'Belum ada cukup data transaksi bulanan untuk menghitung Moving Average. Tambahkan transaksi di beberapa bulan berbeda terlebih dahulu.',
      };
    }
  
    const windowUsed = Math.min(safeWindow, monthlySeries.length);
  
    // Salinan data aktual untuk proyeksi bergulir (rolling SMA)
    const workingSeries = monthlySeries.map((item) => ({
      month: item.month,
      income: Number(item.income || 0),
      expense: Number(item.expense || 0),
      cashflow: Number(item.cashflow || 0),
      isForecast: false,
      forecastIncome: null,
      forecastExpense: null,
      forecastCashflow: null,
    }));
  
    const lastEntry = monthlySeries[monthlySeries.length - 1];
    const [lastYearStr, lastMonthStr] = String(lastEntry.key || '').split('-');
    const baseDate =
      lastYearStr && lastMonthStr
        ? new Date(Number(lastYearStr), Number(lastMonthStr) - 1, 1)
        : new Date();
  
    const forecastRows = [];
  
    for (let step = 1; step <= safeHorizon; step++) {
      const predIncome = averageLastN(workingSeries, 'income', safeWindow);
      const predExpense = averageLastN(workingSeries, 'expense', safeWindow);
      const predCashflow = predIncome - predExpense;
      const label = `${getNextMonthLabel(baseDate, step)} (Prediksi)`;
  
      const row = {
        step,
        month: label,
        income: predIncome,
        expense: predExpense,
        cashflow: predCashflow,
        windowUsed: Math.min(safeWindow, workingSeries.length),
      };
  
      forecastRows.push(row);
  
      workingSeries.push({
        month: label,
        income: null,
        expense: null,
        cashflow: null,
        isForecast: true,
        forecastIncome: predIncome,
        forecastExpense: predExpense,
        forecastCashflow: predCashflow,
      });
    }
  
    // Sambungkan titik terakhir aktual ke titik prediksi pertama agar garis grafik menyambung mulus
    const chartData = workingSeries.map((item, idx) => {
      const isLastActual = idx === monthlySeries.length - 1;
      return {
        ...item,
        forecastIncome: isLastActual ? item.income : item.forecastIncome,
        forecastExpense: isLastActual ? item.expense : item.forecastExpense,
        forecastCashflow: isLastActual ? item.cashflow : item.forecastCashflow,
      };
    });
  
    const nextMonth = forecastRows[0];
  
    const explanation =
      `Prediksi bulan berikutnya dihitung menggunakan metode Simple Moving Average (SMA) dari ${windowUsed} periode bulanan terakhir yang tersedia. ` +
      `Rata-rata pemasukan ${windowUsed} bulan terakhir menghasilkan proyeksi pemasukan berikutnya, dan rata-rata pengeluaran ${windowUsed} bulan terakhir menghasilkan proyeksi pengeluaran berikutnya, sehingga selisih arus kas proyeksinya adalah arus kas bersih yang diperkirakan.`;
  
    return {
      hasEnoughData: monthlySeries.length >= 2,
      windowUsed,
      nextMonthLabel: nextMonth.month,
      nextMonthIncome: nextMonth.income,
      nextMonthExpense: nextMonth.expense,
      nextMonthCashflow: nextMonth.cashflow,
      forecastRows,
      chartData,
      explanation,
    };
  }