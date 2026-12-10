import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BookingCard } from '../../components/cards';
import { Button, ErrorState, Muted, Screen, Title } from '../../components/ui';
import { api } from '../../lib/api';
import { dayKey } from '../../lib/format';
import type { Booking } from '../../lib/types';
import { colors } from '../../theme';

type CalendarData = { bookings: Booking[]; leaves: { id: number; user: string | null; type: string; starts_on: string; ends_on: string }[] };

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function CalendarScreen() {
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selected, setSelected] = useState(() => dayKey(new Date()));

  // Monday-first grid covering whole weeks, like the web calendar.
  const days = useMemo(() => {
    const start = new Date(month);
    start.setDate(1 - ((month.getDay() + 6) % 7));
    const end = new Date(month.getFullYear(), month.getMonth() + 1, 0);
    const count = Math.ceil(((end.getTime() - start.getTime()) / 86_400_000 + 1) / 7) * 7;
    return Array.from({ length: count }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  }, [month]);

  const from = dayKey(days[0]);
  const to = dayKey(days[days.length - 1]);

  const { data, error, refetch, isRefetching } = useQuery({
    queryKey: ['calendar', from, to],
    queryFn: async () => (await api<{ data: CalendarData }>('/calendar', { query: { from, to } })).data,
  });

  const byDay = useMemo(() => {
    const map = new Map<string, Booking[]>();
    data?.bookings.forEach((b) => {
      const key = dayKey(b.scheduled_at);
      map.set(key, [...(map.get(key) ?? []), b]);
    });
    return map;
  }, [data]);

  const shift = (delta: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1));
  const selectedBookings = byDay.get(selected) ?? [];
  const selectedLeaves = data?.leaves.filter((l) => l.starts_on <= selected && l.ends_on >= selected) ?? [];

  if (error) return <ErrorState message={(error as Error).message} onRetry={refetch} />;

  return (
    <Screen onRefresh={refetch} refreshing={isRefetching}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ width: 90 }}><Button title="‹ Prev" variant="secondary" onPress={() => shift(-1)} /></View>
        <Title>{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</Title>
        <View style={{ width: 90 }}><Button title="Next ›" variant="secondary" onPress={() => shift(1)} /></View>
      </View>

      <View style={{ backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 6 }}>
        <View style={{ flexDirection: 'row' }}>
          {weekdays.map((d) => <Text key={d} style={{ flex: 1, textAlign: 'center', color: colors.muted, fontSize: 12, paddingVertical: 4 }}>{d}</Text>)}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {days.map((d) => {
            const key = dayKey(d);
            const count = byDay.get(key)?.length ?? 0;
            const inMonth = d.getMonth() === month.getMonth();
            const isSelected = key === selected;
            return (
              <Pressable key={key} onPress={() => setSelected(key)} style={{ width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 6 }}>
                <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: isSelected ? colors.primary : 'transparent' }}>
                  <Text style={{ color: isSelected ? '#fff' : inMonth ? colors.text : '#CBD5E1', fontWeight: key === dayKey(new Date()) ? '800' : '500' }}>{d.getDate()}</Text>
                </View>
                <View style={{ height: 6, flexDirection: 'row', gap: 2, marginTop: 2 }}>
                  {Array.from({ length: Math.min(count, 3) }).map((_, i) => <View key={i} style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: colors.primary }} />)}
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Title>{new Date(`${selected}T00:00:00`).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</Title>
      {selectedLeaves.map((l) => <Muted key={l.id}>{l.user} is on {l.type} leave</Muted>)}
      {selectedBookings.length === 0 ? <Muted>No bookings on this day.</Muted> : selectedBookings.map((b) => <BookingCard key={b.id} booking={b} />)}
    </Screen>
  );
}
