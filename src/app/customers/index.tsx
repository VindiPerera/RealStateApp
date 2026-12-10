import { useMutation, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { Button, Card, Empty, ErrorState, Field, Loading, Muted } from '../../components/ui';
import { api } from '../../lib/api';
import { usePaged } from '../../lib/hooks';
import type { Customer } from '../../lib/types';
import { colors } from '../../theme';

export default function Customers() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setQ(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const list = usePaged<Customer>('customers', '/customers', { q });

  const add = useMutation({
    mutationFn: () => api('/customers', { method: 'POST', body: { name, phone, email: email || undefined } }),
    onSuccess: async () => {
      setAdding(false);
      setName('');
      setPhone('');
      setEmail('');
      await queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ padding: 12, gap: 8 }}>
        <Field label="Search" value={search} onChangeText={setSearch} placeholder="Name, phone or email" autoCapitalize="none" />
        {adding ? (
          <Card>
            <Field label="Name" value={name} onChangeText={setName} />
            <Field label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <Field label="Email (optional)" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
            {add.error ? <Muted style={{ color: colors.danger }}>{(add.error as Error).message}</Muted> : null}
            <Button title="Save customer" onPress={() => add.mutate()} loading={add.isPending} disabled={!name.trim() || !phone.trim()} />
            <Button title="Cancel" variant="secondary" onPress={() => setAdding(false)} />
          </Card>
        ) : (
          <Button title="Add customer" onPress={() => setAdding(true)} />
        )}
      </View>

      {list.isLoading ? (
        <Loading />
      ) : list.error ? (
        <ErrorState message={(list.error as Error).message} onRetry={list.refetch} />
      ) : (
        <FlatList
          data={list.items}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 12, gap: 10 }}
          renderItem={({ item }) => (
            <Card onPress={() => router.push({ pathname: '/customers/[id]', params: { id: item.id } })}>
              <Text style={{ fontWeight: '700', color: colors.text }}>{item.name}</Text>
              <Muted>{item.phone}{item.email ? ` · ${item.email}` : ''}</Muted>
              <Muted>{item.bookings_count ?? 0} booking(s)</Muted>
            </Card>
          )}
          ListEmptyComponent={<Empty message="No customers found." />}
          onEndReached={() => list.hasNextPage && !list.isFetchingNextPage && list.fetchNextPage()}
          onEndReachedThreshold={0.4}
          refreshing={list.isRefetching && !list.isFetchingNextPage}
          onRefresh={list.refetch}
        />
      )}
    </View>
  );
}
