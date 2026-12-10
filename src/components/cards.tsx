import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { bookingTone, capitalise, dateTimeLabel, inquiryTone, propertyTone } from '../lib/format';
import type { Booking, Inquiry, Property } from '../lib/types';
import { colors } from '../theme';
import { AuthImage } from './AuthImage';
import { Badge, Card, Muted } from './ui';

export function PropertyCard({ property }: { property: Property }) {
  const tone = propertyTone[property.status];
  return (
    <Card onPress={() => router.push({ pathname: '/property/[id]', params: { id: property.id } })} style={{ padding: 0, overflow: 'hidden' }}>
      <AuthImage url={property.cover_url} style={{ height: 150, width: '100%' }} />
      <View style={{ padding: 14, gap: 4 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Muted>{property.reference_code} · {capitalise(property.type)} · {property.listing_type === 'rent' ? 'Rent' : 'Sale'}</Muted>
          <Badge label={capitalise(property.status)} bg={tone.bg} fg={tone.fg} />
        </View>
        <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }}>{property.title}</Text>
        <Text style={{ color: colors.primary, fontWeight: '700' }}>{property.price_label}</Text>
        <Muted>{[property.location?.name, property.size_label].filter(Boolean).join(' · ')}</Muted>
      </View>
    </Card>
  );
}

export function BookingCard({ booking }: { booking: Booking }) {
  const tone = bookingTone[booking.status];
  return (
    <Card onPress={() => router.push({ pathname: '/booking/[id]', params: { id: booking.id } })}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontWeight: '700', color: colors.text }}>{booking.customer?.name}</Text>
        <Badge label={booking.status_label} bg={tone.bg} fg={tone.fg} />
      </View>
      <Text style={{ color: colors.text }}>{booking.property?.title ?? 'Property removed'}</Text>
      <Muted>{dateTimeLabel(booking.scheduled_at)}{booking.agent ? ` · ${booking.agent.name}` : ''}</Muted>
    </Card>
  );
}

export function InquiryCard({ inquiry, children }: { inquiry: Inquiry; children?: React.ReactNode }) {
  const tone = inquiryTone[inquiry.status];
  return (
    <Card>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontWeight: '700', color: colors.text }}>{inquiry.name}</Text>
        <Badge label={capitalise(inquiry.status)} bg={tone.bg} fg={tone.fg} />
      </View>
      <Muted>{inquiry.contact}</Muted>
      {inquiry.property ? <Text style={{ color: colors.text }}>{inquiry.property.title}</Text> : null}
      {inquiry.message ? <Text style={{ color: colors.text }}>{inquiry.message}</Text> : null}
      {children}
    </Card>
  );
}
