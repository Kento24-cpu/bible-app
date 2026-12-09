import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';

import { formatRef } from '@/lib/bible';
import type { ReadingPosition } from '@/lib/reading-position';
import { useToken } from '@/lib/use-token';

export function ContinueReading({
  position,
  className = '',
}: {
  position: ReadingPosition;
  className?: string;
}) {
  const router = useRouter();
  const muted = useToken('muted');

  return (
    <Pressable
      accessibilityRole="button"
      className={`flex-row items-center justify-between rounded bg-mark px-4 py-3 ${className}`}
      onPress={() =>
        router.push({
          pathname: '/chapter/[index]/[chapter]',
          params: {
            index: String(position.bookIndex),
            chapter: String(position.chapter),
          },
        })
      }>
      <View>
        <Text className="text-[12px] text-muted">Continuar leyendo</Text>
        <Text className="mt-0.5 font-serif text-[17px] text-ink">{formatRef(position)}</Text>
      </View>
      <ChevronRight size={18} color={muted} />
    </Pressable>
  );
}
