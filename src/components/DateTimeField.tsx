import DateTimePicker, { DateTimePickerAndroid, type DateTimePickerChangeEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { dateTimeLabel } from '../lib/format';
import { colors } from '../theme';

type Props = { label: string; value: Date; onChange: (value: Date) => void };

export function DateTimeField({ label, value, onChange }: Props) {
  const [iosOpen, setIosOpen] = useState(false);

  const openAndroid = () => {
    DateTimePickerAndroid.open({
      value,
      mode: 'date',
      onValueChange: (_e: DateTimePickerChangeEvent, date: Date) => {
        DateTimePickerAndroid.open({
          value: date,
          mode: 'time',
          onValueChange: (_e2: DateTimePickerChangeEvent, time: Date) => onChange(time),
        });
      },
    });
  };

  return (
    <View style={{ gap: 4 }}>
      <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>{label}</Text>
      <Pressable
        onPress={() => (Platform.OS === 'android' ? openAndroid() : setIosOpen((open) => !open))}
        style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 10, backgroundColor: '#fff', padding: 12 }}>
        <Text style={{ fontSize: 15, color: colors.text }}>{dateTimeLabel(value.toISOString())}</Text>
      </Pressable>
      {Platform.OS === 'ios' && iosOpen ? (
        <DateTimePicker value={value} mode="datetime" display="spinner" onValueChange={(_e: DateTimePickerChangeEvent, date: Date) => onChange(date)} />
      ) : null}
    </View>
  );
}
