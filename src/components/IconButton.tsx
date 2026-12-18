import { Feather } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { useTheme } from '../theme/theme';
import { IconName } from './ui';

/** Квадратная кнопка-иконка для шапки экрана. */
export function IconButton({ icon, label, onPress, dot }: { icon: IconName; label: string; onPress: () => void; dot?: boolean }) {
  const { c } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: c.surface,
        borderWidth: c.borderWidth,
        borderColor: c.border,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Feather name={icon} size={20} color={c.text} />
      {dot ? <View style={{ position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: c.primary }} /> : null}
    </Pressable>
  );
}
