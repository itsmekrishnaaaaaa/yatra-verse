import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';
import { colors } from '../../theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

// The tab bar hands the icon a ColorValue (which can be an opaque platform
// colour), so the props are typed to match rather than narrowed to string.
type TabIconProps = { focused: boolean; color: ColorValue; size: number };

const tab = (title: string, icon: IconName) => ({
  title,
  tabBarIcon: ({ color, size }: TabIconProps) => (
    <Ionicons name={icon} size={size} color={color} />
  ),
});

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.blue,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
      }}
    >
      <Tabs.Screen name="home" options={tab('Home', 'home-outline')} />
      <Tabs.Screen name="explore" options={tab('Explore', 'compass-outline')} />
      <Tabs.Screen name="saved" options={tab('Saved', 'bookmark-outline')} />
      <Tabs.Screen name="profile" options={tab('Profile', 'person-outline')} />
    </Tabs>
  );
}
