import { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/screen-header';
import { BOOKS, chapterCount } from '@/lib/bible';
import { getReadingPosition, type ReadingPosition } from '@/lib/reading-position';

const COLUMNS = 5;
const H_PADDING = 20;
const GAP = 8;

export default function BookScreen() {
  const { index } = useLocalSearchParams<{ index: string }>();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [position, setPosition] = useState<ReadingPosition | null>(null);

  const bookIndex = Number(index);
  const valid = Number.isInteger(bookIndex) && bookIndex >= 0 && bookIndex < BOOKS.length;

  useFocusEffect(
    useCallback(() => {
      let active = true;

      getReadingPosition().then((saved) => {
        if (active) setPosition(saved);
      });

      return () => {
        active = false;
      };
    }, [])
  );

  if (!valid) {
    return null;
  }

  const total = chapterCount(bookIndex);
  const chapters = Array.from({ length: total }, (_, i) => i + 1);
  const cellSize = Math.floor((width - H_PADDING * 2 - GAP * (COLUMNS - 1)) / COLUMNS);
  const here = position?.bookIndex === bookIndex ? position : null;

  return (
    <View className="flex-1 bg-paper" style={{ paddingTop: insets.top }}>
      <ScreenHeader
        title={BOOKS[bookIndex]}
        subtitle={`${total} ${total === 1 ? 'capítulo' : 'capítulos'}`}
        onBack={() => router.back()}
      />
      {here ? (
        <Pressable
          accessibilityRole="button"
          className="mx-5 mt-5 rounded bg-mark px-4 py-3"
          onPress={() =>
            router.push({
              pathname: '/chapter/[index]/[chapter]',
              params: { index: String(here.bookIndex), chapter: String(here.chapter) },
            })
          }>
          <Text className="text-[12px] text-muted">Continuar leyendo</Text>
          <Text className="mt-0.5 font-serif text-[17px] text-ink">
            {`${BOOKS[here.bookIndex]} ${here.chapter}:${here.verse}`}
          </Text>
        </Pressable>
      ) : null}
      <FlatList
        data={chapters}
        keyExtractor={(chapter) => String(chapter)}
        numColumns={COLUMNS}
        columnWrapperClassName="gap-2"
        contentContainerClassName="gap-2 px-5 pt-6 pb-8"
        renderItem={({ item }) => {
          const isCurrent = item === here?.chapter;

          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Capítulo ${item}`}
              accessibilityState={{ selected: isCurrent }}
              style={{ width: cellSize, height: cellSize }}
              className={`items-center justify-center rounded-[3px] border ${
                isCurrent ? 'border-accent bg-accent' : 'border-rule bg-surface'
              }`}
              onPress={() =>
                router.push({
                  pathname: '/chapter/[index]/[chapter]',
                  params: { index: String(bookIndex), chapter: String(item) },
                })
              }>
              <Text
                className={`font-serif text-[18px] ${isCurrent ? 'text-paper' : 'text-ink'}`}>
                {item}
              </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}
