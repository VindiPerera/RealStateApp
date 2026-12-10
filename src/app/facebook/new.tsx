import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Share } from 'react-native';
import { Button, ErrorState, Field, Loading, Muted, Screen } from '../../components/ui';
import { api } from '../../lib/api';
import { colors } from '../../theme';

export default function NewFacebookPost() {
  const { propertyId } = useLocalSearchParams<{ propertyId: string }>();
  const queryClient = useQueryClient();
  // Null until the user edits; the generated draft is shown until then.
  const [editedCaption, setCaption] = useState<string | null>(null);
  const [editedHashtags, setHashtags] = useState<string | null>(null);

  const draft = useQuery({
    queryKey: ['facebook-draft', propertyId],
    queryFn: async () => (await api<{ data: { caption: string; hashtags: string[] } }>(`/facebook/draft/${propertyId}`)).data,
    staleTime: Infinity,
  });

  const caption = editedCaption ?? draft.data?.caption ?? '';
  const hashtags = editedHashtags ?? draft.data?.hashtags.join(', ') ?? '';

  const publish = useMutation({
    mutationFn: () => api('/facebook', { method: 'POST', body: { property_id: Number(propertyId), caption, hashtags: hashtags || undefined, action: 'publish' } }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['facebook'] });
      router.replace('/facebook');
    },
  });

  const shareText = () => `${caption}\n\n${hashtags.split(',').map((h) => h.trim()).filter(Boolean).map((h) => `#${h}`).join(' ')}`.trim();

  if (draft.isLoading) return <Loading />;
  if (draft.error) return <ErrorState message={(draft.error as Error).message} onRetry={draft.refetch} />;

  return (
    <Screen>
      <Muted>The post text is generated from the property. Edit it before publishing.</Muted>
      <Field label="Caption" value={caption} onChangeText={setCaption} multiline style={{ minHeight: 180 }} />
      <Field label="Hashtags (comma separated)" value={hashtags} onChangeText={setHashtags} autoCapitalize="none" />
      {publish.error ? <Muted style={{ color: colors.danger }}>{(publish.error as Error).message}</Muted> : null}
      <Button title="Publish to Facebook Page" onPress={() => publish.mutate()} loading={publish.isPending} disabled={!caption.trim()} />
      <Button title="Share via other apps" variant="secondary" onPress={() => Share.share({ message: shareText() })} disabled={!caption.trim()} />
    </Screen>
  );
}
