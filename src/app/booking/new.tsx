import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { DateTimeField } from '../../components/DateTimeField';
import { Button, Card, Chips, Field, Muted, Screen } from '../../components/ui';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { toServerDateTime } from '../../lib/format';
import type { Customer, Paginated, Property } from '../../lib/types';
import { colors } from '../../theme';

function Picker<T extends { id: number }>({ label, path, placeholder, selected, onSelect, render }: {
  label: string; path: string; placeholder: string; selected: T | null; onSelect: (item: T | null) => void; render: (item: T) => string;
}) {
  const [q, setQ] = useState('');
  const { data } = useQuery({
    queryKey: ['picker', path, q],
    enabled: !selected,
    queryFn: async () => (await api<Paginated<T>>(path, { query: { q } })).data.slice(0, 5),
  });

  if (selected) {
    return (
      <View style={{ gap: 4 }}>
        <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>{label}</Text>
        <Card><Text style={{ color: colors.text, fontWeight: '600' }}>{render(selected)}</Text><Pressable onPress={() => onSelect(null)}><Text style={{ color: colors.primary }}>Change</Text></Pressable></Card>
      </View>
    );
  }

  return (
    <View style={{ gap: 6 }}>
      <Field label={label} value={q} onChangeText={setQ} placeholder={placeholder} autoCapitalize="none" />
      {data?.map((item) => (
        <Pressable key={item.id} onPress={() => onSelect(item)}><Card><Text style={{ color: colors.text }}>{render(item)}</Text></Card></Pressable>
      ))}
    </View>
  );
}

export default function NewBooking() {
  const params = useLocalSearchParams<{ propertyId?: string; propertyTitle?: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [property, setProperty] = useState<Property | null>(
    params.propertyId ? ({ id: Number(params.propertyId), title: params.propertyTitle ?? 'Selected property', reference_code: '' } as Property) : null,
  );
  const [mode, setMode] = useState<'existing' | 'new'>('existing');
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [when, setWhen] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(10, 0, 0, 0);
    return d;
  });
  const [notes, setNotes] = useState('');

  const save = useMutation({
    mutationFn: () =>
      api('/bookings', {
        method: 'POST',
        body: {
          property_id: property?.id,
          agent_id: user?.role === 'agent' ? user.id : undefined,
          ...(mode === 'existing' ? { customer_id: customer?.id } : { new_customer_name: name, new_customer_phone: phone, new_customer_email: email || undefined }),
          scheduled_at: toServerDateTime(when),
          channel: 'app',
          status: 'pending',
          notes: notes || undefined,
        },
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['bookings'] });
      await queryClient.invalidateQueries({ queryKey: ['calendar'] });
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      router.back();
    },
  });

  const ready = property && (mode === 'existing' ? customer : name.trim() && phone.trim());

  return (
    <Screen>
      <Picker<Property> label="Property" path="/properties" placeholder="Search by title or reference" selected={property} onSelect={setProperty} render={(p) => (p.reference_code ? `${p.reference_code} · ${p.title}` : p.title)} />

      <Chips options={[{ value: 'existing', label: 'Existing customer' }, { value: 'new', label: 'New customer' }]} value={mode} onChange={setMode} />

      {mode === 'existing' ? (
        <Picker<Customer> label="Customer" path="/customers" placeholder="Search name, phone or email" selected={customer} onSelect={setCustomer} render={(c) => `${c.name} · ${c.phone}`} />
      ) : (
        <>
          <Field label="Customer name" value={name} onChangeText={setName} />
          <Field label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          <Field label="Email (optional)" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        </>
      )}

      <DateTimeField label="Site visit date & time" value={when} onChange={setWhen} />
      <Field label="Notes (optional)" value={notes} onChangeText={setNotes} multiline />

      {save.error ? <Muted style={{ color: colors.danger }}>{(save.error as Error).message}</Muted> : null}
      <Button title="Create booking" onPress={() => save.mutate()} loading={save.isPending} disabled={!ready} />
    </Screen>
  );
}
