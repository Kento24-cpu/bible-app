import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function NotFoundScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-1 items-center justify-center bg-paper px-8"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
      <Text accessibilityRole="header" className="text-center font-serif-bold text-[22px] text-ink">
        No encontramos esta página
      </Text>
      <Pressable
        accessibilityRole="button"
        hitSlop={12}
        className="mt-5 rounded bg-accent px-5 py-3"
        onPress={() => router.replace('/')}>
        <Text className="text-[15px] font-semibold text-paper">Volver a los libros</Text>
      </Pressable>
    </View>
  );
}
