/**
 * DayDetailModal: Shows details for a selected day and allows editing.
 *
 * Appears when tapping a day in the heatmap.
 * Shows the date, current mood, and note.
 * Allows changing the mood or adding/editing a note.
 */

import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import {
    Modal,
    Pressable,
    StyleSheet,
    TextInput,
    View,
} from 'react-native';

import { MoodSelector } from '@/components/mood-selector';
import { ThemedText } from '@/components/themed-text';
import { Colors, getMoodColor } from '@/constants/theme';
import type { CheckIn, MoodLevel } from '@/types/check-in';
import { MoodLabels } from '@/types/check-in';
import { formatDisplayDate, isToday } from '@/utils/dates';

type DayDetailModalProps = {
  visible: boolean;
  dateKey: string | null;
  checkIn?: CheckIn;
  isDark: boolean;
  onClose: () => void;
  onSave: (dateKey: string, level: MoodLevel, note?: string) => void;
  onDelete: (dateKey: string) => void;
};

export function DayDetailModal({
  visible,
  dateKey,
  checkIn,
  isDark,
  onClose,
  onSave,
  onDelete,
}: DayDetailModalProps) {
  const [note, setNote] = useState(checkIn?.note ?? '');
  const themeColors = Colors[isDark ? 'dark' : 'light'];

  // Reset note when modal opens with new data
  const handleShow = () => {
    setNote(checkIn?.note ?? '');
  };

  const handleMoodSelect = (level: MoodLevel) => {
    if (!dateKey) return;
    onSave(dateKey, level, note || undefined);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleDelete = () => {
    if (!dateKey) return;
    onDelete(dateKey);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    onClose();
  };

  const handleNoteChange = (text: string) => {
    setNote(text.slice(0, 30));
  };

  const handleNoteSave = () => {
    if (!dateKey || !checkIn) return;
    onSave(dateKey, checkIn.level, note || undefined);
  };

  if (!dateKey) return null;

  const displayDate = formatDisplayDate(dateKey);
  const isTodayDate = isToday(dateKey);
  const moodColor = checkIn ? getMoodColor(checkIn.level, isDark) : undefined;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
      onShow={handleShow}>
      <View
        style={[
          styles.container,
          { backgroundColor: themeColors.background },
        ]}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft} />
          <ThemedText type="subtitle" style={styles.headerTitle}>
            {isTodayDate ? 'Today' : displayDate}
          </ThemedText>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <ThemedText style={styles.closeText}>Done</ThemedText>
          </Pressable>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Current status */}
          {checkIn && (
            <View style={styles.statusSection}>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: moodColor },
                ]}>
                <ThemedText style={styles.statusText}>
                  {MoodLabels[checkIn.level]}
                </ThemedText>
              </View>
            </View>
          )}

          {/* Mood selector */}
          <View style={styles.selectorSection}>
            <MoodSelector
              selectedLevel={checkIn?.level}
              onSelect={handleMoodSelect}
            />
          </View>

          {/* Note input - only show if there's a check-in */}
          {checkIn && (
            <View style={styles.noteSection}>
              <ThemedText style={styles.noteLabel}>Note (optional)</ThemedText>
              <TextInput
                style={[
                  styles.noteInput,
                  {
                    color: themeColors.text,
                    backgroundColor: themeColors.card,
                    borderColor: themeColors.cardBorder,
                  },
                ]}
                value={note}
                onChangeText={handleNoteChange}
                placeholder="Add a short note..."
                placeholderTextColor={themeColors.icon}
                maxLength={30}
                onBlur={handleNoteSave}
                returnKeyType="done"
                onSubmitEditing={handleNoteSave}
              />
              <ThemedText style={styles.charCount}>{note.length}/30</ThemedText>
            </View>
          )}

          {/* Delete button - only show if there's a check-in */}
          {checkIn && (
            <Pressable onPress={handleDelete} style={styles.deleteButton}>
              <ThemedText style={styles.deleteText}>
                Remove check-in
              </ThemedText>
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(128, 128, 128, 0.3)',
  },
  headerLeft: {
    width: 60,
  },
  headerTitle: {
    textAlign: 'center',
  },
  closeButton: {
    width: 60,
    alignItems: 'flex-end',
  },
  closeText: {
    color: '#0a7ea4',
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 24,
    gap: 32,
  },
  statusSection: {
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  statusText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  selectorSection: {
    alignItems: 'center',
  },
  noteSection: {
    gap: 8,
  },
  noteLabel: {
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.7,
  },
  noteInput: {
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  charCount: {
    fontSize: 12,
    opacity: 0.5,
    textAlign: 'right',
  },
  deleteButton: {
    alignItems: 'center',
    paddingVertical: 16,
    marginTop: 'auto',
  },
  deleteText: {
    color: '#e57373',
    fontSize: 16,
  },
});

