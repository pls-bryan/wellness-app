/**
 * Onboarding popup component.
 * 
 * Shows intro slides on first app launch as a modal popup:
 * 1. Set your tone - main UX demo
 * 2. See your stats - stats/heatmap preview
 * 3. Build your streak - notification permission
 * 
 * Designed to show the main app (3 mood buttons) behind the popup.
 */

import { LinearGradient } from 'expo-linear-gradient';
import React, { useRef, useState } from 'react';
import {
  Dimensions,
  Image,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import PagerView from 'react-native-pager-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { MoodColors } from '@/constants/theme';

// 3x3 grid pattern for slide 2: green, yellow, red / yellow, yellow, green / green, green, green
// Note: Using default MoodColors for onboarding since it shows before user selects palette
const HEATMAP_GRID = [
  [MoodColors.high, MoodColors.neutral, MoodColors.low],
  [MoodColors.neutral, MoodColors.neutral, MoodColors.high],
  [MoodColors.high, MoodColors.high, MoodColors.high],
];

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const POPUP_WIDTH = Math.min(SCREEN_WIDTH - 40, 360);

type OnboardingProps = {
  onComplete: () => void;
  isDark: boolean;
};

type SlideData = {
  title: string;
  subtitle: string;
  description: string;
  icon?: string;
  customIcon?: 'logo' | 'grid';
  colors: string[];
};

const SLIDES: SlideData[] = [
  {
    title: 'Set your tone',
    subtitle: 'One tap. That\'s it.',
    description: 'Red, yellow, or green—log how you\'re feeling in a single tap.',
    customIcon: 'logo',
    colors: [MoodColors.high, MoodColors.neutral, MoodColors.low],
  },
  {
    title: 'See your stats',
    subtitle: 'Track your patterns',
    description: 'Watch your mood unfold over time with a simple heatmap.',
    customIcon: 'grid',
    colors: ['#81c784', '#4db6ac', '#4fc3f7'],
  },
  {
    title: 'Build your streak',
    subtitle: 'Stay consistent',
    description: 'Get gentle reminders to check in daily.',
    icon: '🔔',
    colors: ['#ffd54f', '#ffb74d', '#ff8a65'],
  },
];

export function Onboarding({ onComplete, isDark }: OnboardingProps) {
  const insets = useSafeAreaInsets();
  const pagerRef = useRef<PagerView>(null);
  const [currentPage, setCurrentPage] = useState(0);

  const isLastSlide = currentPage === SLIDES.length - 1;

  const handleNext = () => {
    if (isLastSlide) {
      onComplete();
    } else {
      pagerRef.current?.setPage(currentPage + 1);
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const handlePageSelected = (e: { nativeEvent: { position: number } }) => {
    setCurrentPage(e.nativeEvent.position);
  };

  const popupBackground = isDark ? '#1c1c1e' : '#ffffff';
  const textColor = isDark ? '#ECEDEE' : '#11181C';
  const subtextColor = isDark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.6)';

  return (
    <View style={styles.overlay}>
      {/* Semi-transparent backdrop */}
      <Pressable style={styles.backdrop} onPress={handleSkip} />
      
      {/* Popup card */}
      <View 
        style={[
          styles.popup, 
          { 
            backgroundColor: popupBackground,
            marginBottom: insets.bottom + 20,
          }
        ]}>
        {/* Close button */}
        <Pressable style={styles.closeButton} onPress={handleSkip}>
          <ThemedText style={[styles.closeText, { color: subtextColor }]}>✕</ThemedText>
        </Pressable>

        {/* Slides */}
        <PagerView
          ref={pagerRef}
          style={styles.pager}
          initialPage={0}
          onPageSelected={handlePageSelected}>
          {SLIDES.map((slide, index) => (
            <View key={index} style={styles.slide}>
              {/* Icon area */}
              <View style={styles.iconContainer}>
                {slide.customIcon === 'logo' ? (
                  <Image
                    source={require('@/assets/images/stoplife_icon.png')}
                    style={styles.logoImage}
                  />
                ) : slide.customIcon === 'grid' ? (
                  <View style={styles.gridContainer}>
                    {HEATMAP_GRID.map((row, rowIndex) => (
                      <View key={rowIndex} style={styles.gridRow}>
                        {row.map((color, colIndex) => (
                          <View
                            key={colIndex}
                            style={[styles.gridCell, { backgroundColor: color }]}
                          />
                        ))}
                      </View>
                    ))}
                  </View>
                ) : (
                  <LinearGradient
                    colors={slide.colors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.iconGradient}>
                    <ThemedText style={styles.icon}>{slide.icon}</ThemedText>
                  </LinearGradient>
                )}
              </View>

              {/* Text content */}
              <View style={styles.textContainer}>
                <ThemedText style={[styles.title, { color: textColor }]}>
                  {slide.title}
                </ThemedText>
                <ThemedText style={[styles.subtitle, { color: textColor }]}>
                  {slide.subtitle}
                </ThemedText>
                <ThemedText style={[styles.description, { color: subtextColor }]}>
                  {slide.description}
                </ThemedText>
              </View>
            </View>
          ))}
        </PagerView>

        {/* Bottom section: dots + button */}
        <View style={styles.bottomSection}>
          {/* Dot indicators */}
          <View style={styles.dotsContainer}>
            {SLIDES.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  {
                    backgroundColor: index === currentPage
                      ? (isDark ? '#fff' : '#11181C')
                      : (isDark ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'),
                  },
                ]}
              />
            ))}
          </View>

          {/* Next/Got it button */}
          <Pressable
            style={({ pressed }) => [
              styles.nextButton,
              { opacity: pressed ? 0.8 : 1 },
            ]}
            onPress={handleNext}>
            <LinearGradient
              colors={isLastSlide ? ['#ffd54f', '#ffb74d'] : ['#81c784', '#66bb6a']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.nextButtonGradient}>
              <ThemedText style={styles.nextButtonText}>
                {isLastSlide ? 'Got it!' : 'Next'}
              </ThemedText>
            </LinearGradient>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  popup: {
    width: POPUP_WIDTH,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 10,
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 16,
    zIndex: 10,
    padding: 8,
  },
  closeText: {
    fontSize: 20,
    fontWeight: '300',
  },
  pager: {
    height: 340,
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  iconContainer: {
    marginBottom: 16,
  },
  iconGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 48,
    lineHeight: 60,
    textAlign: 'center',
  },
  logoImage: {
    width: 140,
    height: 140,
    resizeMode: 'contain',
  },
  gridContainer: {
    width: 120,
    height: 120,
    gap: 6,
    justifyContent: 'center',
  },
  gridRow: {
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
  },
  gridCell: {
    width: 34,
    height: 34,
    borderRadius: 8,
  },
  textContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 30,
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 22,
    marginBottom: 8,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 280,
  },
  bottomSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  nextButton: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  nextButtonGradient: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
  },
});
