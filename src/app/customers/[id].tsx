import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { Linking } from 'react-native';
import { BookingCard } from '../../components/cards';
import { Button, Card, ErrorState, Loading, Muted, Row, Screen, Title } from '../../components/ui';
import { api } from '../../lib/api';
import type { Customer } from '../../lib/types';

export default function CustomerDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: customer, isLoading, error, refetch } = useQuery({
    queryKey: ['customer', id],
    queryFn: async () => (await api<{ data: Customer }>(`/customers/${id}`)).data,
  });

  if (isLoading) return <Loading />;
  if (error || !customer) return <ErrorState message={(error as Error)?.message ?? 'Customer not found.'} onRetry={refetch} />;

  return (
    <Screen>
      <Card>
        <Title>{customer.name}</Title>
        <Row label="Phone" value={customer.phone} />
        <Row label="Email" value={customer.email} />
      </Card>
      <Button title="Call" variant="secondary" onPress={() => Linking.openURL(`tel:${customer.phone}`)} />
      {customer.email ? <Button title="Email" variant="secondary" onPress={() => Linking.openURL(`mailto:${customer.email}`)} /> : null}

      <Title>Bookings</Title>
      {customer.bookings?.length ? customer.bookings.map((b) => <BookingCard key={b.id} booking={b} />) : <Muted>No bookings yet.</Muted>}
    </Screen>
  );
}
