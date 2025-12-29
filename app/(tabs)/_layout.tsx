import { createMaterialTopTabNavigator, MaterialTopTabNavigationEventMap, MaterialTopTabNavigationOptions } from '@react-navigation/material-top-tabs';
import { ParamListBase, TabNavigationState } from '@react-navigation/native';
import { withLayoutContext } from 'expo-router';
import React from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const { Navigator } = createMaterialTopTabNavigator();

// Wrap the navigator with expo-router's layout context
const MaterialTopTabs = withLayoutContext<
  MaterialTopTabNavigationOptions,
  typeof Navigator,
  TabNavigationState<ParamListBase>,
  MaterialTopTabNavigationEventMap
>(Navigator);

// Base width for iPhone Pro Max (~430pt)
const BASE_WIDTH = 430;

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { width: screenWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Dynamic icon size: 48px base, scaled by screen width
  const scale = screenWidth / BASE_WIDTH;
  const iconSize = Math.round(48 * scale);
  const tabWidth = screenWidth / 4; // 4 tabs
  const highlightColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)';

  return (
    <MaterialTopTabs
      tabBarPosition="bottom"
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        tabBarInactiveTintColor: Colors[colorScheme ?? 'light'].tabIconDefault,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: isDark ? Colors.dark.background : Colors.light.background,
          paddingTop: 12,
          paddingBottom: insets.bottom + 8,
          borderTopWidth: 0,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarIndicatorStyle: {
          backgroundColor: 'transparent',
        },
        tabBarPressColor: 'transparent',
        swipeEnabled: true,
        animationEnabled: true,
      }}>
      <MaterialTopTabs.Screen
        name="index"
        options={{
          title: 'Today',
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.tabItem, { width: tabWidth, backgroundColor: focused ? highlightColor : 'transparent' }]}>
              <Image
                source={require('@/assets/images/stoplife_icon_tab.png')}
                style={{ width: iconSize, height: iconSize, tintColor: color }}
              />
            </View>
          ),
        }}
      />
      <MaterialTopTabs.Screen
        name="heatmap"
        options={{
          title: 'Heatmap',
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.tabItem, { width: tabWidth, backgroundColor: focused ? highlightColor : 'transparent' }]}>
              <IconSymbol size={iconSize} name="calendar" color={color} />
            </View>
          ),
        }}
      />
      <MaterialTopTabs.Screen
        name="stats"
        options={{
          title: 'Stats',
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.tabItem, { width: tabWidth, backgroundColor: focused ? highlightColor : 'transparent' }]}>
              <IconSymbol size={iconSize} name="chart.bar.fill" color={color} />
            </View>
          ),
        }}
      />
      <MaterialTopTabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.tabItem, { width: tabWidth, backgroundColor: focused ? highlightColor : 'transparent' }]}>
              <IconSymbol size={iconSize} name="gearshape.fill" color={color} />
            </View>
          ),
        }}
      />
    </MaterialTopTabs>
  );
}

const styles = StyleSheet.create({
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 12,
  },
});
