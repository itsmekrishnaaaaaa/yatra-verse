import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, spacing, typography } from '../theme';
import { Button } from './ui/Button';

type Props = {
  visible: boolean;
  startDate: Date | null;
  endDate: Date | null;
  onClose: () => void;
  onApply: (start: Date, end: Date) => void;
};

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function formatRange(start: Date | null, end: Date | null) {
  if (!start) return 'Select departure date';
  const startStr = `${start.getDate()} ${SHORT_MONTHS[start.getMonth()]} ${start.getFullYear()}`;
  if (!end) return `${startStr} — Select return date`;
  const endStr = `${end.getDate()} ${SHORT_MONTHS[end.getMonth()]} ${end.getFullYear()}`;
  const diffDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
  return `${startStr} – ${endStr} (${diffDays} ${diffDays === 1 ? 'night' : 'nights'})`;
}

export function CalendarPickerModal({
  visible,
  startDate,
  endDate,
  onClose,
  onApply,
}: Props) {
  // Default to October 2025 to match showcase if not set
  const initialDate = startDate ?? new Date(2025, 9, 12);
  const [currentYear, setCurrentYear] = useState(initialDate.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(initialDate.getMonth()); // 0-indexed

  const [tempStart, setTempStart] = useState<Date | null>(
    startDate ?? new Date(2025, 9, 12)
  );
  const [tempEnd, setTempEnd] = useState<Date | null>(
    endDate ?? new Date(2025, 9, 19)
  );

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const handleDateClick = (dayNumber: number) => {
    const clicked = new Date(currentYear, currentMonth, dayNumber);
    clicked.setHours(0, 0, 0, 0);

    if (!tempStart || (tempStart && tempEnd)) {
      setTempStart(clicked);
      setTempEnd(null);
    } else {
      // tempStart exists and no tempEnd
      if (clicked.getTime() < tempStart.getTime()) {
        setTempStart(clicked);
        setTempEnd(null);
      } else {
        setTempEnd(clicked);
      }
    }
  };

  // Generate calendar days
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
  // getDay(): 0 is Sunday, 1 is Monday... convert so Monday is 0
  const startDayOfWeek = (firstDayOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const handleApply = () => {
    if (tempStart && tempEnd) {
      onApply(tempStart, tempEnd);
      onClose();
    } else if (tempStart) {
      const nextDay = new Date(tempStart);
      nextDay.setDate(nextDay.getDate() + 7);
      onApply(tempStart, nextDay);
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.sheetTitle}>Select Travel Dates</Text>
            <Pressable onPress={onClose} hitSlop={12} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={colors.navy} />
            </Pressable>
          </View>

          {/* Month Navigation */}
          <View style={styles.monthNav}>
            <Pressable onPress={prevMonth} style={styles.navArrow} hitSlop={12}>
              <Ionicons name="chevron-back" size={20} color={colors.navy} />
            </Pressable>
            <Text style={styles.monthTitle}>
              {MONTH_NAMES[currentMonth]} {currentYear}
            </Text>
            <Pressable onPress={nextMonth} style={styles.navArrow} hitSlop={12}>
              <Ionicons name="chevron-forward" size={20} color={colors.navy} />
            </Pressable>
          </View>

          {/* Weekday Labels */}
          <View style={styles.weekRow}>
            {WEEKDAYS.map((w) => (
              <Text key={w} style={styles.weekText}>
                {w}
              </Text>
            ))}
          </View>

          {/* Days Grid */}
          <View style={styles.daysGrid}>
            {/* Empty slots for days before 1st of month */}
            {Array.from({ length: startDayOfWeek }).map((_, i) => (
              <View key={`empty-${i}`} style={styles.dayCell} />
            ))}

            {/* Days of current month */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const thisDate = new Date(currentYear, currentMonth, day);
              thisDate.setHours(0, 0, 0, 0);

              const isStart =
                tempStart &&
                tempStart.getFullYear() === currentYear &&
                tempStart.getMonth() === currentMonth &&
                tempStart.getDate() === day;

              const isEnd =
                tempEnd &&
                tempEnd.getFullYear() === currentYear &&
                tempEnd.getMonth() === currentMonth &&
                tempEnd.getDate() === day;

              const isInRange =
                tempStart &&
                tempEnd &&
                thisDate.getTime() > tempStart.getTime() &&
                thisDate.getTime() < tempEnd.getTime();

              return (
                <Pressable
                  key={`day-${day}`}
                  style={[
                    styles.dayCell,
                    isInRange && styles.inRangeCell,
                    isStart && styles.startCell,
                    isEnd && styles.endCell,
                  ]}
                  onPress={() => handleDateClick(day)}
                >
                  <View
                    style={[
                      styles.dayCircle,
                      (isStart || isEnd) && styles.selectedCircle,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayNumber,
                        (isStart || isEnd) && styles.selectedDayNumber,
                        isInRange && styles.inRangeDayNumber,
                      ]}
                    >
                      {day}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* Summary Box */}
          <View style={styles.summaryWrap}>
            <Ionicons name="calendar-outline" size={18} color={colors.teal} />
            <Text style={styles.summaryText}>
              {formatRange(tempStart, tempEnd)}
            </Text>
          </View>

          {/* Footer Action */}
          <Button
            title="Apply Dates"
            onPress={handleApply}
            disabled={!tempStart}
            style={{ marginTop: spacing.md }}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 30, 54, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  sheet: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    ...shadows.card,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sheetTitle: {
    ...typography.heading,
    fontSize: 18,
    color: colors.navy,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    marginBottom: spacing.xs,
  },
  navArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitle: {
    ...typography.heading,
    fontSize: 16,
    color: colors.navy,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: spacing.xs,
  },
  weekText: {
    width: 40,
    textAlign: 'center',
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inRangeCell: {
    backgroundColor: '#E6FAF7',
  },
  startCell: {
    borderTopLeftRadius: 21,
    borderBottomLeftRadius: 21,
    backgroundColor: '#E6FAF7',
  },
  endCell: {
    borderTopRightRadius: 21,
    borderBottomRightRadius: 21,
    backgroundColor: '#E6FAF7',
  },
  dayCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedCircle: {
    backgroundColor: colors.navy,
  },
  dayNumber: {
    ...typography.body,
    fontSize: 14,
    color: colors.navy,
  },
  selectedDayNumber: {
    color: colors.textInverse,
    fontWeight: '700',
  },
  inRangeDayNumber: {
    color: colors.navy,
    fontWeight: '600',
  },
  summaryWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#F1F5F9',
    padding: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.md,
  },
  summaryText: {
    ...typography.caption,
    fontSize: 13,
    color: colors.navy,
    fontWeight: '600',
    flex: 1,
  },
});
