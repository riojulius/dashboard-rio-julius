export function formatRupiah(amount) {
    const num = Number(amount) || 0;
    const isNegative = num < 0;
    const formatted = Math.abs(num).toLocaleString('id-ID');
    return `${isNegative ? '- ' : ''}Rp ${formatted}`;
  }
  
  export function formatTanggalIndonesia(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
  
  export function getTanggalHariIniLengkap() {
    return new Date().toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }
  