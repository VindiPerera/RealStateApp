import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, View } from 'react-native';
import { BookingCard } from '../../components/cards';
import { Button, Chips, Empty, ErrorState, Loading } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { usePaged } from '../../lib/hooks';
import type { Booking, BookingStatus } from '../../lib/types';
import { colors } from '../../theme';

const filters: { value: BookingStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function Bookings() {
  const { can } = useAuth();
  const [status, setStatus] = useState<BookingStatus | ''>('');
  const list = usePaged<Booking>('bookings', '/bookings', { status });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ padding: 12, gap: 8 }}>
        <Chips options={filters} value={status} onChange={setStatus} />
        {can('bookings.manage') ? <Button title="New booking" onPress={() => router.push('/booking/new')} /> : null}
      </View>

      {list.isLoading ? (
        <Loading />
      ) : list.error ? (
        <ErrorState message={(list.error as Error).message} onRetry={list.refetch} />
      ) : (
        <FlatList
          data={list.items}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <BookingCard booking={item} />}
          contentContainerStyle={{ padding: 12, gap: 12 }}
          ListEmptyComponent={<Empty message="No bookings yet." />}
          onEndReached={() => list.hasNextPage && !list.isFetchingNextPage && list.fetchNextPage()}
          onEndReachedThreshold={0.4}
          refreshing={list.isRefetching && !list.isFetchingNextPage}
          onRefresh={list.refetch}
        />
      )}
    </View>
  );
}
