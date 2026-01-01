/**
 * PalettePickerInline: Expandable inline palette selector.
 *
 * Shows palette name in a light box. When tapped, expands to show
 * palette options. Tap an option to select it.
 */

import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { type ColorPalette, Colors, PALETTES } from '@/constants/theme';

type PalettePickerInlineProps = {
  selectedPalette: ColorPalette;
  isDark: boolean;
  onSelect: (palette: ColorPalette) => void;
};

const PALETTE_ITEM_HEIGHT = 40;
const VISIBLE_ITEMS = 4;

const PALETTE_LABELS: Record<ColorPalette, string> = {
  default: 'Default',
  pastel: 'Pastel',
  earth: 'Earth Tone',
  jewels: 'Jewels',
};

const PALETTE_OPTIONS: ColorPalette[] = ['default', 'pastel', 'earth', 'jewels'];

export function PalettePickerInline({
  selectedPalette,
  isDark,
  onSelect,
}: PalettePickerInlineProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [tempPalette, setTempPalette] = useState(selectedPalette);
  const themeColors = Colors[isDark ? 'dark' : 'light'];

  // Animation for expansion
  const expandedHeight = useSharedValue(PALETTE_ITEM_HEIGHT);

  // Animate height when expanding/collapsing
  useEffect(() => {
    expandedHeight.value = withTiming(
      isExpanded ? PALETTE_ITEM_HEIGHT * VISIBLE_ITEMS : PALETTE_ITEM_HEIGHT,
      { duration: 200 }
    );
  }, [isExpanded, expandedHeight]);

  // Reset temp palette when selection changes externally
  useEffect(() => {
    setTempPalette(selectedPalette);
  }, [selectedPalette]);

  const handleContainerPress = () => {
    if (!isExpanded) {
      // Expand
      Haptics.selectionAsync();
      setIsExpanded(true);
    }
  };

  const handlePalettePress = (palette: ColorPalette) => {
    // Select, confirm, and close immediately
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTempPalette(palette);
    setIsExpanded(false);
    // Small delay to let animation start before updating parent
    setTimeout(() => {
      onSelect(palette);
    }, 50);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    height: expandedHeight.value,
  }));

  const backgroundGray = isDark ? '#2a2d30' : '#e8e8e8';

  return (
    <View style={[styles.wrapper, { backgroundColor: backgroundGray }]}>
      <Pressable onPress={handleContainerPress}>
        <Animated.View
          style={[
            styles.container,
            { backgroundColor: backgroundGray },
            animatedStyle,
          ]}>
          {isExpanded ? (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}>
              {PALETTE_OPTIONS.map((palette) => (
                <Pressable
                  key={palette}
                  onPress={() => handlePalettePress(palette)}
                  style={[
                    styles.paletteItem,
                    tempPalette === palette && styles.paletteItemSelected,
                  ]}>
                  <ThemedText
                    style={[
                      styles.paletteText,
                      tempPalette === palette && styles.paletteTextSelected,
                    ]}>
                    {PALETTE_LABELS[palette]}
                  </ThemedText>
                </Pressable>
              ))}
            </ScrollView>
          ) : (
            <View style={styles.collapsedContent}>
              <ThemedText style={styles.paletteText}>
                {PALETTE_LABELS[selectedPalette]}
              </ThemedText>
            </View>
          )}
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  container: {
    borderRadius: 8,
    overflow: 'hidden',
    minWidth: 120,
  },
  collapsedContent: {
    height: PALETTE_ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  scrollContent: {
    paddingVertical: 0,
  },
  paletteItem: {
    height: PALETTE_ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  paletteItemSelected: {
    backgroundColor: 'rgba(10, 126, 164, 0.15)',
  },
  paletteText: {
    fontSize: 16,
    fontWeight: '500',
  },
  paletteTextSelected: {
    fontWeight: '700',
    color: '#0a7ea4',
  },
});

