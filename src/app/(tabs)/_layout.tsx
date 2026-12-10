import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { useAuth } from '../../lib/auth';
import { colors } from '../../theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

function TabIcon({ name, color, size }: { name: IconName; color: ColorValue; size: number }) {
  return <Ionicons name={name} size={size} color={color as string} />;
}

const icon = (name: IconName) => function Icon(props: { color: ColorValue; size: number }) {
  return <TabIcon name={name} {...props} />;
};

export default function TabsLayout() {
  const { can } = useAuth();

  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: colors.primary, headerTitleStyle: { color: colors.text } }}>
      <Tabs.Screen name="index" options={{ title: 'Dashboard', tabBarIcon: icon('grid-outline'), href: can('dashboard.view') ? undefined : null }} />
      <Tabs.Screen name="properties" options={{ title: 'Properties', tabBarIcon: icon('home-outline'), href: can('properties.view') ? undefined : null }} />
      <Tabs.Screen name="bookings" options={{ title: 'Bookings', tabBarIcon: icon('calendar-outline'), href: can('bookings.view') ? undefined : null }} />
      <Tabs.Screen name="calendar" options={{ title: 'Calendar', tabBarIcon: icon('time-outline'), href: can('calendar.view') ? undefined : null }} />
      <Tabs.Screen name="more" options={{ title: 'More', tabBarIcon: icon('ellipsis-horizontal') }} />
    </Tabs>
  );
}
