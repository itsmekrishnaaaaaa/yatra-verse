import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, typography } from '../../theme';
import { formatDate, nightsBetween, startOfDay } from '../../utils/dates';
import { StepHeading } from './StepHeading';

type Props = {
  startDate: Date | null;
  endDate: Date | null;
  onChange: (start: Date | null, end: Date | null) => void;
};

const DAY = 86400000;

export function DatesStep({ startDate, endDate, onChange }: Props) {
  const [picking, setPicking] = useState<'start' | 'end' | null>(null);
  const today = startOfDay(new Date());

  const handleChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setPicking(null); // Android shows a dialog that closes itself
    if (event.type === 'dismissed' || !selected) return;
    const date = startOfDay(selected);
    if (picking === 'start') {
      // if the end date is now before the new start, clear it
      onChange(date, endDate && endDate > date ? endDate : null);
    } else {
      onChange(startDate, date);
    }
  };

  const pickerValue =
    picking === 'start' ? (startDate ?? today) : (endDate ?? new Date((startDate ?? today).getTime() + DAY));
  const minimum = picking === 'end' && startDate ? new Date(startDate.getTime() + DAY) : today;
  const nights = startDate && endDate ? nightsBetween(startDate, endDate) : null;

  return (
    <View>
      <StepHeading title="When are you travelling?" subtitle="Pick your departure and return dates." />

      <DateField label="Departure" value={startDate} onPress={() => setPicking('start')} />
      <DateField
        label="Return"
        value={endDate}
        onPress={() => setPicking('end')}
        disabled={!startDate}
      />

      {nights !== null && (
        <Text style={styles.summary}>
          {nights} {nights === 1 ? 'night' : 'nights'}
        </Text>
      )}

      {picking && (
        <View>
          <DateTimePicker
            value={pickerValue}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            minimumDate={minimum}
            onChange={handleChange}
          />
          {Platform.OS === 'ios' && (
            <Pressable onPress={() => setPicking(null)} style={styles.done}>
              <Text style={styles.doneText}>Done</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

function DateField({
  label,
  value,
  onPress,
  disabled,
}: {
  label: string;
  value: Date | null;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={[styles.field, disabled && { opacity: 0.5 }]}>
      <Ionicons name="calendar-outline" size={22} color={colors.blue} />
      <View>
        <Text style={styles.fieldLabel}>{label}</Text>
        <Text style={styles.fieldValue}>{value ? formatDate(value) : 'Select a date'}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  fieldLabel: { ...typography.caption, color: colors.textSecondary },
  fieldValue: { ...typography.body, color: colors.navy, fontWeight: '600' },
  summary: { ...typography.heading, color: colors.blue, marginTop: spacing.sm },
  done: { alignSelf: 'flex-end', padding: spacing.md },
  doneText: { ...typography.body, color: colors.blue, fontWeight: '600' },
});