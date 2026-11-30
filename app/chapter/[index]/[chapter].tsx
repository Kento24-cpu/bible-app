import { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/screen-header';
import { BOOKS, chapterCount, getVerses } from '@/lib/bible';
import { getPreferences, READING_SCALE, type TextSize } from '@/lib/preferences';
import { getReadingPosition, saveReadingPosition } from '@/lib/reading-position';

export default function ChapterScreen() {
  const { index, chapter } = useLocalSearchParams<{ index: string; chapter: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selectedVerse, setSelectedVerse] = useState<number | null>(null);
  const [textSize, setTextSize] = useState<TextSize>('normal');

  const bookIndex = Number(index);
  const chapterNumber = Number(chapter);
  const valid =
    Number.isInteger(bookIndex) &&
    bookIndex >= 0 &&
    bookIndex < BOOKS.length &&
    Number.isInteger(chapterNumber) &&
    chapterNumber >= 1 &&
    chapterNumber <= chapterCount(bookIndex);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      setSelectedVerse(null);
      getReadingPosition().then((saved) => {
        if (active && saved?.bookIndex === bookIndex && saved.chapter === chapterNumber) {
          setSelectedVerse(saved.verse);
        }
      });
      getPreferences().then((preferences) => {
        if (active) setTextSize(preferences.textSize);
      });

      return () => {
        active = false;
      };
    }, [bookIndex, chapterNumber])
  );

  if (!valid) {
    return null;
  }

  const verses = getVerses(bookIndex, chapterNumber);
  const total = chapterCount(bookIndex);
  const scale = READING_SCALE[textSize];
  const goToChapter = (value: number) =>
    router.replace({
      pathname: '/chapter/[index]/[chapter]',
      params: { index: String(bookIndex), chapter: String(value) },
    });

  const selectVerse = (verse: number) => {
    setSelectedVerse(verse);
    void saveReadingPosition({ bookIndex, chapter: chapterNumber, verse }).catch(() => {});
  };

  return (
    <View className="flex-1 bg-paper" style={{ paddingTop: insets.top }}>
      <ScreenHeader
        title={`${BOOKS[bookIndex]} ${chapterNumber}`}
        onBack={() => router.back()}
        trailing={<Text className="pb-1.5 text-[12px] text-muted">Reina-Valera 1909</Text>}
      />
      <FlatList
        data={verses}
        keyExtractor={(verse) => String(verse.verse)}
        contentContainerClassName="gap-1.5 px-4 pb-6 pt-5"
        renderItem={({ item }) => {
          const selected = item.verse === selectedVerse;

          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={selected ? `Versículo ${item.verse}, guardado` : undefined}
              onPress={() => selectVerse(item.verse)}
              className={`-mx-1 rounded px-3 py-1.5 ${selected ? 'bg-mark' : ''}`}>
              <Text
                className="font-serif text-ink"
                style={{ fontSize: scale.fontSize, lineHeight: scale.lineHeight }}>
                <Text className="font-serif-bold text-accent" style={{ fontSize: scale.fontSize * 0.74 }}>
                  {`${item.verse}  `}
                </Text>
                {item.text}
              </Text>
            </Pressable>
          );
        }}
      />
      <View
        className="border-t border-rule px-4 pt-2"
        style={{ paddingBottom: insets.bottom + 8 }}>
        <View className="flex-row items-center">
          <Pressable
            disabled={chapterNumber <= 1}
            hitSlop={12}
            accessibilityRole="button"
            className="min-h-11 flex-1 justify-center py-2"
            onPress={() => goToChapter(chapterNumber - 1)}>
            {chapterNumber > 1 ? (
              <Text className="text-[15px] font-semibold text-accent">Anterior</Text>
            ) : null}
          </Pressable>
          <Text className="text-[13px] text-muted">{`${chapterNumber} / ${total}`}</Text>
          <Pressable
            disabled={chapterNumber >= total}
            hitSlop={12}
            accessibilityRole="button"
            className="min-h-11 flex-1 items-end justify-center py-2"
            onPress={() => goToChapter(chapterNumber + 1)}>
            {chapterNumber < total ? (
              <Text className="text-[15px] font-semibold text-accent">Siguiente</Text>
            ) : null}
          </Pressable>
        </View>
        {selectedVerse ? (
          <Text className="pb-1 text-center text-[12px] text-muted">
            {`Aquí te quedaste · versículo ${selectedVerse}`}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
