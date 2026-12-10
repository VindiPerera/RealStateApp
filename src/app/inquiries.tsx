import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { FlatList, View } from 'react-native';
import { InquiryCard } from '../components/cards';
import { Button, Chips, Empty, ErrorState, Loading } from '../components/ui';
import { api } from '../lib/api';
import { usePaged } from '../lib/hooks';
import type { Inquiry, InquiryStatus } from '../lib/types';
import { colors } from '../theme';

const filters: { value: InquiryStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'unattended', label: 'Unattended' },
  { value: 'attended', label: 'Attended' },
];

export default function Inquiries() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<InquiryStatus | ''>('');
  const list = usePaged<Inquiry>('inquiries', '/inquiries', { status });

  const update = useMutation({
    mutationFn: ({ id, status: next }: { id: number; status: InquiryStatus }) => api(`/inquiries/${id}/status`, { method: 'POST', body: { status: next } }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['inquiries'] });
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ padding: 12 }}>
        <Chips options={filters} value={status} onChange={setStatus} />
      </View>

      {list.isLoading ? (
        <Loading />
      ) : list.error ? (
        <ErrorState message={(list.error as Error).message} onRetry={list.refetch} />
      ) : (
        <FlatList
          data={list.items}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 12, gap: 12 }}
          renderItem={({ item }) => (
            <InquiryCard inquiry={item}>
              {item.status !== 'attended' ? <Button title="Mark attended" variant="secondary" onPress={() => update.mutate({ id: item.id, status: 'attended' })} disabled={update.isPending} /> : null}
            </InquiryCard>
          )}
          ListEmptyComponent={<Empty message="No inquiries." />}
          onEndReached={() => list.hasNextPage && !list.isFetchingNextPage && list.fetchNextPage()}
          onEndReachedThreshold={0.4}
          refreshing={list.isRefetching && !list.isFetchingNextPage}
          onRefresh={list.refetch}
        />
      )}
    </View>
  );
}
