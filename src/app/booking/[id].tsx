import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking } from 'react-native';
import { DateTimeField } from '../../components/DateTimeField';
import { Badge, Button, Card, ErrorState, Loading, Muted, Row, Screen } from '../../components/ui';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { bookingTone, dateTimeLabel, toServerDateTime } from '../../lib/format';
import type { Booking } from '../../lib/types';
import { colors } from '../../theme';

export default function BookingDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { can } = useAuth();
  const queryClient = useQueryClient();
  const [rescheduling, setRescheduling] = useState<Date | null>(null);

  const { data: booking, isLoading, error, refetch } = useQuery({
    queryKey: ['booking', id],
    queryFn: async () => (await api<{ data: Booking }>(`/bookings/${id}`)).data,
  });

  const act = useMutation({
    mutationFn: ({ action, body }: { action: 'confirm' | 'cancel' | 'complete' | 'reschedule'; body?: object }) =>
      api<{ data: Booking }>(`/bookings/${id}/${action}`, { method: 'POST', body }),
    onSuccess: async (result) => {
      queryClient.setQueryData(['booking', id], result.data);
      setRescheduling(null);
      await Promise.all(['bookings', 'calendar', 'dashboard'].map((key) => queryClient.invalidateQueries({ queryKey: [key] })));
    },
    onError: (e) => Alert.alert('Could not update booking', e.message),
  });

  const remove = useMutation({
    mutationFn: () => api(`/bookings/${id}`, { method: 'DELETE' }),
    onSuccess: async () => {
      await Promise.all(['bookings', 'calendar', 'dashboard'].map((key) => queryClient.invalidateQueries({ queryKey: [key] })));
      router.back();
    },
  });

  if (isLoading) return <Loading />;
  if (error || !booking) return <ErrorState message={(error as Error)?.message ?? 'Booking not found.'} onRetry={refetch} />;

  const tone = bookingTone[booking.status];
  const open = booking.status === 'pending' || booking.status === 'confirmed';
  const manage = can('bookings.manage');

  const confirmCancel = () => Alert.alert('Cancel booking', 'Cancel this site visit?', [{ text: 'Keep', style: 'cancel' }, { text: 'Cancel booking', style: 'destructive', onPress: () => act.mutate({ action: 'cancel' }) }]);
  const confirmDelete = () => Alert.alert('Delete booking', 'This cannot be undone.', [{ text: 'Keep', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => remove.mutate() }]);

  return (
    <Screen>
      <Card>
        <Badge label={booking.status_label} bg={tone.bg} fg={tone.fg} />
        <Row label="When" value={dateTimeLabel(booking.scheduled_at)} />
        <Row label="Property" value={booking.property?.title} />
        <Row label="Agent" value={booking.agent?.name} />
        <Row label="Booked via" value={booking.channel} />
        {booking.notes ? <Muted>{booking.notes}</Muted> : null}
      </Card>

      <Card onPress={booking.customer ? () => router.push({ pathname: '/customers/[id]', params: { id: booking.customer!.id } }) : undefined}>
        <Row label="Customer" value={booking.customer?.name} />
        <Row label="Phone" value={booking.customer?.phone} />
        <Row label="Email" value={booking.customer?.email} />
      </Card>

      {booking.customer?.phone ? <Button title="Call customer" variant="secondary" onPress={() => Linking.openURL(`tel:${booking.customer!.phone}`)} /> : null}

      {manage && open ? (
        <>
          {booking.status === 'pending' ? <Button title="Confirm" onPress={() => act.mutate({ action: 'confirm' })} loading={act.isPending} /> : <Button title="Mark completed" onPress={() => act.mutate({ action: 'complete' })} loading={act.isPending} />}

          {rescheduling ? (
            <>
              <DateTimeField label="New date & time" value={rescheduling} onChange={setRescheduling} />
              <Button title="Save new time" onPress={() => act.mutate({ action: 'reschedule', body: { scheduled_at: toServerDateTime(rescheduling) } })} loading={act.isPending} />
            </>
          ) : (
            <Button title="Reschedule" variant="secondary" onPress={() => setRescheduling(new Date(booking.scheduled_at))} />
          )}
          <Button title="Cancel booking" variant="danger" onPress={confirmCancel} />
        </>
      ) : null}

      {manage ? <Button title="Delete" variant="danger" onPress={confirmDelete} loading={remove.isPending} /> : null}
      <Muted style={{ color: colors.muted }}>Reschedule marks the booking as confirmed.</Muted>
    </Screen>
  );
}
