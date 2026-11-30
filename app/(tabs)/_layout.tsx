import { Tabs } from 'expo-router';
import { BookOpen, Settings } from 'lucide-react-native';

import { useToken } from '@/lib/use-token';

export default function TabLayout() {
  const accent = useToken('accent');
  const muted = useToken('muted');
  const paper = useToken('paper');
  const rule = useToken('rule');

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        tabBarActiveTintColor: accent,
        tabBarInactiveTintColor: muted,
        tabBarStyle: {
          backgroundColor: paper,
          borderTopColor: rule,
        },
        tabBarLabelStyle: { fontFamily: 'Literata_600SemiBold', fontSize: 12 },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Libros',
          tabBarIcon: ({ color, size }) => <BookOpen color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Ajustes',
          tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
