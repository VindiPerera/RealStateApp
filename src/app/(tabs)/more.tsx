import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { Alert, Text, View } from 'react-native';
import { Button, Card, Muted, Screen } from '../../components/ui';
import { API_URL } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { colors } from '../../theme';

export default function More() {
  const { user, can, logout } = useAuth();

  const links: { title: string; href: Href; icon: React.ComponentProps<typeof Ionicons>['name']; allowed: boolean }[] = [
    { title: 'Customers', href: '/customers', icon: 'people-outline', allowed: can('customers.manage') },
    { title: 'Inquiries', href: '/inquiries', icon: 'chatbubbles-outline', allowed: can('inquiries.manage') },
    { title: 'Facebook posts', href: '/facebook', icon: 'logo-facebook', allowed: can('facebook.manage') },
  ];

  const confirmLogout = () => Alert.alert('Sign out', 'Sign out of this device?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Sign out', style: 'destructive', onPress: () => void logout() }]);

  return (
    <Screen>
      <Card>
        <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text }}>{user?.name}</Text>
        <Muted>{user?.email}</Muted>
        <Muted>{[user?.designation ?? user?.role, user?.agency].filter(Boolean).join(' · ')}</Muted>
      </Card>

      {links.filter((l) => l.allowed).map((link) => (
        <Card key={link.title} onPress={() => router.push(link.href)}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Ionicons name={link.icon} size={22} color={colors.primary} />
            <Text style={{ flex: 1, fontSize: 16, color: colors.text }}>{link.title}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </View>
        </Card>
      ))}

      <Button title="Sign out" variant="danger" onPress={confirmLogout} />
      <Muted style={{ textAlign: 'center' }}>Server: {API_URL}</Muted>
    </Screen>
  );
}
