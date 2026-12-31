import { ClaimStatus, ItemCategory, ItemStatus, SecurityTier } from '../types';

export function formatRelativeTime(isoDate: string): string {
  const now = new Date();
  const date = new Date(isoDate);
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffMin < 1) return 'Baru saja';
  if (diffMin < 60) return `${diffMin} menit lalu`;
  if (diffHour < 24 && isSameCalendarDay(date, now)) {
    return `${diffHour} jam lalu`;
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameCalendarDay(date, yesterday)) {
    return `Kemarin`;
  }
  if (diffDay < 7) {
    return `${diffDay} hari lalu`;
  }
  return formatShortDate(isoDate);
}

export function isSameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function formatShortDate(isoOrDate: string): string {
  const date = isoOrDate.includes('T') ? new Date(isoOrDate) : new Date(`${isoOrDate}T00:00:00`);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatLongDate(isoOrDate: string): string {
  const date = isoOrDate.includes('T') ? new Date(isoOrDate) : new Date(`${isoOrDate}T00:00:00`);
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function toDateInputValue(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTimeInputValue(date: Date): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function getItemStatusLabel(status: ItemStatus): string {
  return status === 'returned' ? 'Kembali' : 'Hilang';
}

export function getClaimStatusLabel(status: ClaimStatus): string {
  switch (status) {
    case 'pending':
      return 'Menunggu Verifikasi';
    case 'approved':
      return 'Disetujui';
    case 'rejected':
      return 'Ditolak';
    case 'completed':
      return 'Barang Kembali';
  }
}

export function generateReportCode(type: 'found' | 'lost'): string {
  const prefix = type === 'found' ? 'TMN' : 'HLG';
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `LF-${prefix}-${rand}`;
}

export function getSecurityTierForCategory(category: ItemCategory): SecurityTier {
  if (category === 'Elektronik' || category === 'Dompet' || category === 'Kunci') {
    return 'tier_1';
  }
  return 'tier_2';
}

export function getSecurityTierLabel(tier: SecurityTier): string {
  return tier === 'tier_1' ? 'Tier 1' : 'Tier 2';
}

export function getSecurityTierBadgeText(tier: SecurityTier): string {
  return tier === 'tier_1' ? 'Tier 1 · Verifikasi Ketat' : 'Tier 2 · Standar';
}

export function generateTicketId(tier: SecurityTier): string {
  const prefix = tier === 'tier_1' ? 'T1' : 'T2';
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `TKT-${prefix}-${rand}`;
}

export function compressImageToDataUrl(
  file: File,
  maxWidth = 640,
  quality = 0.72
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('Data gambar kosong.'));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.round(img.width * scale);
        const targetH = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        try {
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch {
          resolve(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function sanitizePhoneForWhatsApp(phone?: string): string {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function createPlaceholderImage(label: string, color = '#1D6FE8'): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#EFF6FF"/>
        <stop offset="100%" stop-color="#DBEAFE"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#g)"/>
    <circle cx="400" cy="255" r="76" fill="${color}" fill-opacity="0.12"/>
    <rect x="352" y="218" width="96" height="74" rx="14" fill="none" stroke="${color}" stroke-width="6"/>
    <circle cx="400" cy="255" r="18" fill="none" stroke="${color}" stroke-width="6"/>
    <circle cx="426" cy="237" r="4" fill="${color}"/>
    <text x="400" y="380" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="600" fill="#1E3A8A" text-anchor="middle">${label.replace(/[<>&'"]/g, '')}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
