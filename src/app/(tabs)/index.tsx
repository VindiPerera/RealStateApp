import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { BookingCard, PropertyCard } from '../../components/cards';
import { Card, ErrorState, Loading, Muted, Screen, Title } from '../../components/ui';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { compactMoney } from '../../lib/format';
import type { Dashboard } from '../../lib/types';
import { colors } from '../../theme';

function Stat({ label, value, onPress }: { label: string; value: string | number; onPress?: () => void }) {
  return (
    <Card onPress={onPress} style={{ flexBasis: '47%', flexGrow: 1 }}>
      <Muted>{label}</Muted>
      <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text }}>{value}</Text>
    </Card>
  );
}

export default function DashboardScreen() {
  const { user, can } = useAuth();
  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => (await api<{ data: Dashboard }>('/dashboard')).data,
  });

  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorState message={(error as Error)?.message ?? 'Could not load the dashboard.'} onRetry={refetch} />;

  return (
    <Screen onRefresh={refetch} refreshing={isRefetching}>
      <Text style={{ fontSize: 20, fontWeight: '700', color: colors.text }}>Hello, {user?.name.split(' ')[0]}</Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <Stat label="Available" value={data.properties.available} />
        <Stat label="Reserved" value={data.properties.reserved} />
        <Stat label="Bookings today" value={data.bookings.today} />
        <Stat label="Pending bookings" value={data.bookings.pending} />
        {can('inquiries.manage') ? <Stat label="Unattended inquiries" value={data.inquiries.unattended} onPress={() => router.push('/inquiries')} /> : null}
        <Stat label="Sold this year" value={compactMoney(data.sales.value_sold_this_year)} />
      </View>

      {data.sales.target_percent !== null ? (
        <Card>
          <Muted>Annual target</Muted>
          <View style={{ height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' }}>
            <View style={{ height: 8, width: `${Math.min(100, data.sales.target_percent)}%`, backgroundColor: colors.primary }} />
          </View>
          <Muted>{data.sales.target_percent}% of {compactMoney(data.sales.annual_target)}</Muted>
        </Card>
      ) : null}

      <Title>Upcoming bookings</Title>
      {data.upcoming_bookings.length === 0 ? <Muted>No upcoming bookings.</Muted> : data.upcoming_bookings.map((b) => <BookingCard key={b.id} booking={b} />)}

      <Title>New listings</Title>
      {data.new_properties.map((p) => <PropertyCard key={p.id} property={p} />)}
    </Screen>
  );
}
