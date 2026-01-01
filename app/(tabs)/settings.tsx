/**
 * Settings Screen: App preferences and data management.
 *
 * - Theme toggle (Light / Dark / Auto)
 * - Clear all data with confirmation
 */

import * as Haptics from 'expo-haptics';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PalettePickerInline } from '@/components/palette-picker-inline';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { type ColorPalette, Colors } from '@/constants/theme';
import { ThemePreference, useTheme } from '@/contexts/theme-context';
import { deleteAllCheckIns } from '@/storage/check-ins';
import { areNotificationsEnabled, disableNotifications, enableNotifications } from '@/utils/notifications';

type ThemeOption = {
  value: ThemePreference;
  label: string;
};

const THEME_OPTIONS: ThemeOption[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'auto', label: 'Auto' },
];

const THEME_HINTS: Record<ThemePreference, string> = {
  light: 'Always use light theme',
  dark: 'Always use dark theme',
  auto: "Follows your device's system setting",
};

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { preference, setPreference, colorScheme, colorPalette, setColorPalette } = useTheme();
  const isDark = colorScheme === 'dark';
  const themeColors = Colors[isDark ? 'dark' : 'light'];

  const [isClearing, setIsClearing] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  // Check notification status when screen focuses
  useFocusEffect(
    useCallback(() => {
      checkNotificationStatus();
    }, [])
  );

  const checkNotificationStatus = async () => {
    const enabled = await areNotificationsEnabled();
    setNotificationsEnabled(enabled);
  };

  const handleNotificationToggle = async (enable: boolean) => {
    // Don't do anything if already in the desired state
    if (enable === notificationsEnabled) return;
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    if (enable) {
      // Enable notifications
      const granted = await enableNotifications();
      if (granted) {
        setNotificationsEnabled(true);
      } else {
        Alert.alert(
          'Permission Required',
          'Please enable notifications in your device settings to receive reminders.',
        );
      }
    } else {
      // Disable notifications
      await disableNotifications();
      setNotificationsEnabled(false);
    }
  };

  const handleThemeChange = (newPref: ThemePreference) => {
    setPreference(newPref);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handlePaletteChange = (newPalette: ColorPalette) => {
    setColorPalette(newPalette);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your check-ins. This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Clear Data',
          style: 'destructive',
          onPress: async () => {
            setIsClearing(true);
            const success = await deleteAllCheckIns();
            setIsClearing(false);

            if (success) {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              Alert.alert('Data Cleared', 'All check-ins have been deleted.');
            } else {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
              Alert.alert('Error', 'Failed to clear data. Please try again.');
            }
          },
        },
      ]
    );
  };

  return (
    <ThemedView
      style={[
        styles.container,
        { paddingTop: insets.top + 20,  },
      ]}>
      {/* Header */}
      <View style={styles.header}>
        <ThemedText type="title">Settings</ThemedText>
      </View>

      {/* Settings sections */}
      <View style={styles.sections}>
        {/* Theme Section */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Appearance
          </ThemedText>
          <View
            style={[
              styles.card,
              { backgroundColor: themeColors.card, borderColor: themeColors.cardBorder },
            ]}>
            <View style={styles.settingRow}>
              <ThemedText style={styles.settingLabel}>Theme</ThemedText>
              <View
                style={[
                  styles.segmentedControl,
                  { backgroundColor: isDark ? '#2a2d30' : '#e8e8e8' },
                ]}>
                {THEME_OPTIONS.map((option) => {
                  const isSelected = preference === option.value;
                  return (
                    <Pressable
                      key={option.value}
                      onPress={() => handleThemeChange(option.value)}
                      style={[
                        styles.segment,
                        isSelected && [
                          styles.segmentSelected,
                          { backgroundColor: themeColors.background },
                        ],
                      ]}>
                      <ThemedText
                        style={[
                          styles.segmentText,
                          isSelected && styles.segmentTextSelected,
                        ]}>
                        {option.label}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>
          <ThemedText style={styles.sectionHint}>
            {THEME_HINTS[preference]}
          </ThemedText>

          {/* Color Palette Section */}
          <View
            style={[
              styles.card,
              { backgroundColor: themeColors.card, borderColor: themeColors.cardBorder },
            ]}>
            <View style={styles.settingRow}>
              <ThemedText style={styles.settingLabel}>Color Palette</ThemedText>
              <PalettePickerInline
                selectedPalette={colorPalette}
                isDark={isDark}
                onSelect={handlePaletteChange}
              />
            </View>
          </View>
          <ThemedText style={styles.sectionHint}>
            Choose colors for Low, Neutral, and High states
          </ThemedText>
        </View>

        {/* Notifications Section */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Notifications
          </ThemedText>
          <View
            style={[
              styles.card,
              { backgroundColor: themeColors.card, borderColor: themeColors.cardBorder },
            ]}>
            <View style={styles.settingRow}>
              <ThemedText style={styles.settingLabel}>Push Notifications</ThemedText>
              <View
                style={[
                  styles.segmentedControl,
                  { backgroundColor: isDark ? '#2a2d30' : '#e8e8e8' },
                ]}>
                <Pressable
                  onPress={() => handleNotificationToggle(false)}
                  style={[
                    styles.segment,
                    !notificationsEnabled && [
                      styles.segmentSelected,
                      { backgroundColor: themeColors.background },
                    ],
                  ]}>
                  <ThemedText
                    style={[
                      styles.segmentText,
                      !notificationsEnabled && styles.segmentTextSelected,
                    ]}>
                    Disable
                  </ThemedText>
                </Pressable>
                <Pressable
                  onPress={() => handleNotificationToggle(true)}
                  style={[
                    styles.segment,
                    notificationsEnabled && [
                      styles.segmentSelected,
                      { backgroundColor: themeColors.background },
                    ],
                  ]}>
                  <ThemedText
                    style={[
                      styles.segmentText,
                      notificationsEnabled && styles.segmentTextSelected,
                    ]}>
                    Enable
                  </ThemedText>
                </Pressable>
              </View>
            </View>
          </View>
          <ThemedText style={styles.sectionHint}>
            Daily reminders and year progress updates
          </ThemedText>
        </View>

        {/* Data Section */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Data
          </ThemedText>
          <View
            style={[
              styles.card,
              { backgroundColor: themeColors.card, borderColor: themeColors.cardBorder },
            ]}>
            <Pressable
              onPress={handleClearData}
              disabled={isClearing}
              style={({ pressed }) => [
                styles.dangerButton,
                pressed && styles.dangerButtonPressed,
              ]}>
              <ThemedText style={styles.dangerButtonText}>
                {isClearing ? 'Clearing...' : 'Clear All Data'}
              </ThemedText>
            </Pressable>
          </View>
          <ThemedText style={styles.sectionHint}>
            Permanently deletes all your check-ins
          </ThemedText>
        </View>

        {/* Developer Section 
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Developer
          </ThemedText>
          <View
            style={[
              styles.card,
              { backgroundColor: themeColors.card, borderColor: themeColors.cardBorder },
            ]}>
            <Pressable
              onPress={async () => {
                await resetOnboarding();
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                Alert.alert('Onboarding Reset', 'Restart the app to see the onboarding flow again.');
              }}
              style={({ pressed }) => [
                styles.devButton,
                pressed && styles.devButtonPressed,
              ]}>
              <ThemedText style={styles.devButtonText}>
                Reset Onboarding
              </ThemedText>
            </Pressable>
          </View>
          <ThemedText style={styles.sectionHint}>
            Shows intro slides again on next app restart
          </ThemedText>
        </View>*/}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <ThemedText style={styles.footerText}>
          Your data is stored locally on your device
        </ThemedText>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },
  header: {
    marginBottom: 32,
  },
  sections: {
    flex: 1,
    gap: 24,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 4,
  },
  sectionHint: {
    fontSize: 13,
    opacity: 0.5,
    paddingHorizontal: 4,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  settingLabel: {
    fontSize: 16,
  },
  segmentedControl: {
    flexDirection: 'row',
    borderRadius: 8,
    padding: 3,
  },
  segment: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
  },
  segmentSelected: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  segmentText: {
    fontSize: 14,
    opacity: 0.6,
  },
  segmentTextSelected: {
    opacity: 1,
    fontWeight: '600',
  },
  dangerButton: {
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#e53935',
    margin: 12,
    borderRadius: 8,
  },
  dangerButtonPressed: {
    opacity: 0.8,
  },
  dangerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  devButton: {
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#666',
    margin: 12,
    borderRadius: 8,
  },
  devButtonPressed: {
    opacity: 0.8,
  },
  devButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 16,
    marginTop: 92,
  },
  footerText: {
    fontSize: 13,
    opacity: 0.4,
    textAlign: 'center',
  },
});
