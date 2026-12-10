import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { FlatList, View } from 'react-native';
import { PropertyCard } from '../../components/cards';
import { Chips, Empty, ErrorState, Field, Loading } from '../../components/ui';
import { api } from '../../lib/api';
import { usePaged } from '../../lib/hooks';
import type { Lookups, Property, PropertyStatus, PropertyType } from '../../lib/types';
import { colors } from '../../theme';

const statuses: { value: PropertyStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'available', label: 'Available' },
  { value: 'reserved', label: 'Reserved' },
  { value: 'sold', label: 'Sold' },
];

const types: { value: PropertyType | ''; label: string }[] = [
  { value: '', label: 'Any type' },
  { value: 'house', label: 'House' },
  { value: 'land', label: 'Land' },
  { value: 'apartment', label: 'Apartment' },
  { value: 'villa', label: 'Villa' },
  { value: 'commercial', label: 'Commercial' },
];

export default function Properties() {
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<PropertyStatus | ''>('');
  const [type, setType] = useState<PropertyType | ''>('');
  const [locationId, setLocationId] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setQ(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const lookups = useQuery({ queryKey: ['lookups'], queryFn: async () => (await api<{ data: Lookups }>('/lookups')).data, staleTime: 5 * 60_000 });

  const list = usePaged<Property>('properties', '/properties', { q, status, type, location_id: locationId });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ padding: 12, gap: 8 }}>
        <Field label="Search" value={search} onChangeText={setSearch} placeholder="Title or reference code" autoCapitalize="none" />
        <Chips options={statuses} value={status} onChange={setStatus} />
        <Chips options={types} value={type} onChange={setType} />
        {lookups.data?.locations.length ? (
          <Chips options={[{ value: '', label: 'All locations' }, ...lookups.data.locations.map((l) => ({ value: String(l.id), label: l.name }))]} value={locationId} onChange={setLocationId} />
        ) : null}
      </View>

      {list.isLoading ? (
        <Loading />
      ) : list.error ? (
        <ErrorState message={(list.error as Error).message} onRetry={list.refetch} />
      ) : (
        <FlatList
          data={list.items}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <PropertyCard property={item} />}
          contentContainerStyle={{ padding: 12, gap: 12 }}
          ListEmptyComponent={<Empty message="No properties match your filters." />}
          onEndReached={() => list.hasNextPage && !list.isFetchingNextPage && list.fetchNextPage()}
          onEndReachedThreshold={0.4}
          refreshing={list.isRefetching && !list.isFetchingNextPage}
          onRefresh={list.refetch}
        />
      )}
    </View>
  );
}
