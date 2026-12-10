import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { Linking, ScrollView, Text, View } from 'react-native';
import { AuthImage } from '../../components/AuthImage';
import { Badge, Button, Card, ErrorState, Loading, Muted, Row, Screen, Title } from '../../components/ui';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { capitalise, propertyTone } from '../../lib/format';
import type { Property } from '../../lib/types';
import { colors } from '../../theme';

export default function PropertyDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { can } = useAuth();
  const { data: property, isLoading, error, refetch } = useQuery({
    queryKey: ['property', id],
    queryFn: async () => (await api<{ data: Property }>(`/properties/${id}`)).data,
  });

  if (isLoading) return <Loading />;
  if (error || !property) return <ErrorState message={(error as Error)?.message ?? 'Property not found.'} onRetry={refetch} />;

  const tone = propertyTone[property.status];

  return (
    <Screen padded={false}>
      {property.photos.length > 0 ? (
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={{ height: 240, flexGrow: 0 }}>
          {property.photos.map((photo) => (
            <AuthImage key={photo.id} url={photo.url} style={{ width: 400, maxWidth: '100%', height: 240, minWidth: 360 }} />
          ))}
        </ScrollView>
      ) : (
        <AuthImage url={null} style={{ height: 160 }} />
      )}

      <View style={{ padding: 16, gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Muted>{property.reference_code} · {capitalise(property.type)} · {property.listing_type === 'rent' ? 'For rent' : 'For sale'}</Muted>
          <Badge label={capitalise(property.status)} bg={tone.bg} fg={tone.fg} />
        </View>
        <Text style={{ fontSize: 22, fontWeight: '800', color: colors.text }}>{property.title}</Text>
        <Text style={{ fontSize: 20, fontWeight: '800', color: colors.primary }}>{property.price_label}</Text>

        <Card>
          <Row label="Location" value={property.location?.name} />
          <Row label="Size" value={property.size_label} />
          <Row label="Bedrooms" value={property.bedrooms} />
          <Row label="Bathrooms" value={property.bathrooms} />
          <Row label="Listed" value={property.listed_date} />
          <Row label="Agent" value={property.agent?.name} />
          <Row label="Agent phone" value={property.agent?.phone} />
        </Card>

        {property.description ? <Card><Title>Description</Title><Text style={{ color: colors.text, lineHeight: 21 }}>{property.description}</Text></Card> : null}

        {property.amenities?.length || property.categories?.length ? (
          <Card>
            <Title>Features</Title>
            <Text style={{ color: colors.text }}>{[...(property.categories ?? []), ...(property.amenities ?? [])].join(' · ')}</Text>
          </Card>
        ) : null}

        {property.owner ? (
          <Card>
            <Title>Owner</Title>
            <Row label="Name" value={property.owner.owner_name} />
            <Row label="Phone" value={property.owner.owner_phone} />
            <Row label="Address" value={property.owner.owner_address} />
          </Card>
        ) : null}

        {property.map_url ? <Button title="Open map" variant="secondary" onPress={() => Linking.openURL(property.map_url!)} /> : null}
        {property.agent?.phone ? <Button title={`Call ${property.agent.name}`} variant="secondary" onPress={() => Linking.openURL(`tel:${property.agent!.phone}`)} /> : null}
        {can('bookings.manage') ? (
          <Button title="Book a site visit" onPress={() => router.push({ pathname: '/booking/new', params: { propertyId: property.id, propertyTitle: property.title } })} />
        ) : null}
        {can('facebook.manage') ? (
          <Button title="Share to Facebook" variant="secondary" onPress={() => router.push({ pathname: '/facebook/new', params: { propertyId: property.id } })} />
        ) : null}
      </View>
    </Screen>
  );
}
