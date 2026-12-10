import { useQuery } from '@tanstack/react-query';
import { Text } from 'react-native';
import { Badge, Card, ErrorState, Loading, Muted, Screen } from '../../components/ui';
import { api } from '../../lib/api';
import { capitalise, dateTimeLabel } from '../../lib/format';
import type { FacebookPost } from '../../lib/types';
import { colors } from '../../theme';

type Data = { account: { page_name: string; connected: boolean }; posts: FacebookPost[] };

export default function FacebookPosts() {
  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['facebook'],
    queryFn: async () => (await api<{ data: Data }>('/facebook')).data,
  });

  if (isLoading) return <Loading />;
  if (error || !data) return <ErrorState message={(error as Error)?.message ?? 'Could not load posts.'} onRetry={refetch} />;

  return (
    <Screen onRefresh={refetch} refreshing={isRefetching}>
      <Card>
        <Text style={{ fontWeight: '700', color: colors.text }}>{data.account.page_name}</Text>
        <Muted>{data.account.connected ? 'Page connected' : 'Page not connected. Connect it from the web portal.'}</Muted>
      </Card>

      {data.posts.length === 0 ? <Muted>No posts yet.</Muted> : null}
      {data.posts.map((post) => (
        <Card key={post.id}>
          <Badge label={capitalise(post.status)} bg={post.status === 'published' ? '#E7F3EC' : '#FDF3E2'} fg={post.status === 'published' ? '#157347' : '#92580A'} />
          <Text style={{ color: colors.text }}>{post.caption}</Text>
          {post.hashtags.length ? <Muted>{post.hashtags.map((h) => `#${h}`).join(' ')}</Muted> : null}
          <Muted>
            {post.property?.title ? `${post.property.title} · ` : ''}
            {post.published_at ? dateTimeLabel(post.published_at) : post.scheduled_at ? `Scheduled ${dateTimeLabel(post.scheduled_at)}` : ''}
          </Muted>
        </Card>
      ))}
    </Screen>
  );
}
