import type { BookingStatus, InquiryStatus, PropertyStatus } from './types';

export const dateLabel = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

export const timeLabel = (iso: string) =>
  new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

export const dateTimeLabel = (iso: string) => `${dateLabel(iso)}, ${timeLabel(iso)}`;

/** Local calendar day as YYYY-MM-DD (not UTC), for grouping bookings by day. */
export const dayKey = (value: Date | string) => {
  const d = typeof value === 'string' ? new Date(value) : value;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Laravel accepts "YYYY-MM-DD HH:mm:ss" and interprets it in the app timezone. */
export const toServerDateTime = (d: Date) => `${dayKey(d)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:00`;

export const money = (value: number) => `LKR ${Math.round(value).toLocaleString()}`;

export const compactMoney = (value: number) => {
  if (value >= 1_000_000) return `LKR ${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `LKR ${(value / 1_000).toFixed(1)}K`;
  return `LKR ${Math.round(value)}`;
};

type Tone = { bg: string; fg: string };

export const propertyTone: Record<PropertyStatus, Tone> = {
  available: { bg: '#ECFCCB', fg: '#4D7C0F' },
  reserved: { bg: '#FDF3E2', fg: '#92580A' },
  sold: { bg: '#E2E8F0', fg: '#526071' },
  draft: { bg: '#E2E8F0', fg: '#526071' },
};

export const bookingTone: Record<BookingStatus, Tone> = {
  confirmed: { bg: '#E7F3EC', fg: '#157347' },
  pending: { bg: '#FDF3E2', fg: '#92580A' },
  cancelled: { bg: '#FDECEA', fg: '#B42318' },
  completed: { bg: '#E2E8F0', fg: '#526071' },
  noshow: { bg: '#FDECEA', fg: '#B42318' },
};

export const inquiryTone: Record<InquiryStatus, Tone> = {
  new: { bg: '#E0F2FE', fg: '#155E8F' },
  unattended: { bg: '#FDECEA', fg: '#B42318' },
  attended: { bg: '#E7F3EC', fg: '#157347' },
};

export const capitalise = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);
