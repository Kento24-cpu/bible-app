import { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronRight } from 'lucide-react-native';

import { ScreenHeader } from '@/components/screen-header';
import { BOOKS, chapterCount, verseText } from '@/lib/bible';
import { verseOfTheDay } from '@/lib/daily-verse';
import { getReadingPosition, type ReadingPosition } from '@/lib/reading-position';
import { useToken } from '@/lib/use-token';

// Canonical groups, the way a study Bible prints them.
const SECTIONS = [
  { label: 'Pentateuco', from: 0, to: 4 },
  { label: 'Históricos', from: 5, to: 16 },
  { label: 'Poéticos', from: 17, to: 21 },
  { label: 'Profetas mayores', from: 22, to: 26 },
  { label: 'Profetas menores', from: 27, to: 38 },
  { label: 'Evangelios', from: 39, to: 42 },
  { label: 'Historia', from: 43, to: 43 },
  { label: 'Cartas de Pablo', from: 44, to: 56 },
  { label: 'Cartas generales', from: 57, to: 64 },
  { label: 'Apocalipsis', from: 65, to: 65 },
];

const TESTAMENTS = [
  { key: 'old', label: 'Antiguo Testamento', from: 0, to: 38 },
  { key: 'new', label: 'Nuevo Testamento', from: 39, to: 65 },
] as const;

type TestamentKey = (typeof TESTAMENTS)[number]['key'];

type Row = { kind: 'section'; label: string } | { kind: 'book'; index: number };

function rowsFor(from: number, to: number): Row[] {
  return SECTIONS.filter((section) => section.from >= from && section.to <= to).flatMap(
    (section) => [
      { kind: 'section' as const, label: section.label },
      ...Array.from({ length: section.to - section.from + 1 }, (_, offset) => ({
        kind: 'book' as const,
        index: section.from + offset,
      })),
    ]
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const muted = useToken('muted');
  const [testamentKey, setTestamentKey] = useState<TestamentKey>('old');
  const [position, setPosition] = useState<ReadingPosition | null>(null);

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

  const testament = TESTAMENTS.find((entry) => entry.key === testamentKey) ?? TESTAMENTS[0];
  const rows = rowsFor(testament.from, testament.to);
  const daily = verseOfTheDay();
  const dailyText = verseText(daily);

  return (
    <View className="flex-1 bg-paper" style={{ paddingTop: insets.top }}>
      <ScreenHeader
        title="Biblia"
        trailing={<Text className="pb-1.5 text-[12px] text-muted">Reina-Valera 1909</Text>}
      />
      <View className="mt-4 flex-row gap-6 px-5">
        {TESTAMENTS.map(({ key, label }) => {
          const active = key === testamentKey;

          return (
            <Pressable
              key={key}
              onPress={() => setTestamentKey(key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              className={`border-b-2 pb-2 ${active ? 'border-accent' : 'border-transparent'}`}>
              <Text
                numberOfLines={1}
                className={`text-[14px] font-semibold ${active ? 'text-ink' : 'text-muted'}`}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <FlatList
        key={testamentKey}
        data={rows}
        keyExtractor={(row) => (row.kind === 'section' ? `s-${row.label}` : `b-${row.index}`)}
        contentContainerClassName="px-5 pb-8"
        ListHeaderComponent={
          <View>
            {dailyText ? (
              <Pressable
                accessibilityRole="button"
                className="mt-5 rounded border border-rule bg-surface px-4 py-3"
                onPress={() =>
                  router.push({
                    pathname: '/chapter/[index]/[chapter]',
                    params: {
                      index: String(daily.bookIndex),
                      chapter: String(daily.chapter),
                    },
                  })
                }>
                <Text className="text-[12px] font-semibold text-accent">Versículo del día</Text>
                <Text
                  numberOfLines={4}
                  className="mt-1.5 font-serif text-[15px] leading-6 text-ink">
                  {dailyText}
                </Text>
                <Text className="mt-2 text-[13px] text-muted">
                  {`${BOOKS[daily.bookIndex]} ${daily.chapter}:${daily.verse}`}
                </Text>
              </Pressable>
            ) : null}
            {position ? (
              <Pressable
                accessibilityRole="button"
                className="mt-5 flex-row items-center justify-between rounded bg-mark px-4 py-3"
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
                  <Text className="mt-0.5 font-serif text-[17px] text-ink">
                    {`${BOOKS[position.bookIndex]} ${position.chapter}:${position.verse}`}
                  </Text>
                </View>
                <ChevronRight size={18} color={muted} />
              </Pressable>
            ) : null}
          </View>
        }
        renderItem={({ item }) => {
          if (item.kind === 'section') {
            return (
              <Text className="pb-1 pt-7 text-[13px] font-semibold text-muted">{item.label}</Text>
            );
          }

          const count = chapterCount(item.index);

          return (
            <Pressable
              accessibilityRole="button"
              className="flex-row items-center justify-between border-b border-rule py-3.5"
              onPress={() =>
                router.push({
                  pathname: '/book/[index]',
                  params: { index: String(item.index) },
                })
              }>
              <Text className="font-serif text-[18px] text-ink">{BOOKS[item.index]}</Text>
              <Text className="text-[13px] text-muted">
                {`${count} ${count === 1 ? 'capítulo' : 'capítulos'}`}
              </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}
