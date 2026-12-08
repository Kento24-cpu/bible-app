import { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Star } from 'lucide-react-native';

import { ScreenHeader } from '@/components/screen-header';
import { BOOKS, verseText, type VerseRef } from '@/lib/bible';
import { getFavorites, toggleFavorite } from '@/lib/favorites';
import { useToken } from '@/lib/use-token';

export default function FavoritesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const accent = useToken('accent');
  const [favorites, setFavorites] = useState<VerseRef[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      getFavorites().then((saved) => {
        if (active) setFavorites(saved);
      });

      return () => {
        active = false;
      };
    }, [])
  );

  return (
    <View className="flex-1 bg-paper" style={{ paddingTop: insets.top }}>
      <ScreenHeader title="Favoritos" />
      <FlatList
        data={favorites}
        keyExtractor={(ref) => `${ref.bookIndex}-${ref.chapter}-${ref.verse}`}
        contentContainerClassName="px-5 pb-8 pt-3"
        ListEmptyComponent={
          <Text className="mt-4 text-[15px] leading-6 text-muted">
            Todavía no guardaste versículos. Toca uno mientras lees y elige «Guardar».
          </Text>
        }
        renderItem={({ item }) => {
          const reference = `${BOOKS[item.bookIndex]} ${item.chapter}:${item.verse}`;

          return (
            <View className="flex-row items-start gap-3 border-b border-rule py-3">
              <Pressable
                accessibilityRole="button"
                className="flex-1"
                onPress={() =>
                  router.push({
                    pathname: '/chapter/[index]/[chapter]',
                    params: { index: String(item.bookIndex), chapter: String(item.chapter) },
                  })
                }>
                <Text className="text-[12px] font-semibold text-accent">{reference}</Text>
                <Text numberOfLines={3} className="mt-1 font-serif text-[15px] leading-6 text-ink">
                  {verseText(item) ?? ''}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Quitar ${reference} de favoritos`}
                hitSlop={12}
                className="min-h-11 justify-center"
                onPress={() =>
                  void toggleFavorite(item)
                    .then(setFavorites)
                    .catch(() => {})
                }>
                <Star size={18} color={accent} fill={accent} />
              </Pressable>
            </View>
          );
        }}
      />
    </View>
  );
}
