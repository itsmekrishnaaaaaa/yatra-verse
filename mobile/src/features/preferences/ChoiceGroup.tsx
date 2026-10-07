import { View, StyleSheet } from 'react-native';
import { spacing } from '../../theme';
import { Chip } from '../../components/ui/Chip';
import { Option } from '../../types';

type Props = {
  options: Option[];
  selectedIds: string[];
  onToggle: (id: string) => void;
};

// Shows chips. The screen decides whether tapping selects one or many.
export function ChoiceGroup({ options, selectedIds, onToggle }: Props) {
  return (
    <View style={styles.row}>
      {options.map((o) => (
        <Chip
          key={o.id}
          label={o.label}
          selected={selectedIds.includes(o.id)}
          onPress={() => onToggle(o.id)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});