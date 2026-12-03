export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function daysUntilExpiry(expiredDate: Date | string): number {
  const target = typeof expiredDate === "string" ? new Date(expiredDate) : expiredDate;
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function getExpiryBadge(expiredDate: Date | string): {
  label: string;
  tone: "danger" | "warning" | "ok";
  days: number;
} {
  const days = daysUntilExpiry(expiredDate);
  if (days <= 0) {
    return { label: "Sudah ED", tone: "danger", days };
  }
  if (days <= 90) {
    return { label: `ED ${days} hari`, tone: "danger", days };
  }
  if (days <= 180) {
    return { label: `ED ${Math.ceil(days / 30)} bln`, tone: "warning", days };
  }
  return { label: "Aman", tone: "ok", days };
}
