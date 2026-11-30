import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';

import { useToken } from '@/lib/use-token';

type Props = {
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
  onBack?: () => void;
};

export function ScreenHeader({ title, subtitle, trailing, onBack }: Props) {
  const accent = useToken('accent');

  return (
    <View className="px-5">
      {onBack ? (
        <Pressable
          onPress={onBack}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Atrás"
          className="mb-1 flex-row items-center self-start py-2">
          <ChevronLeft size={18} color={accent} />
          <Text className="text-[15px] font-semibold text-accent">Atrás</Text>
        </Pressable>
      ) : null}
      <View className="mt-3 flex-row items-end justify-between">
        <Text
          accessibilityRole="header"
          className="flex-1 font-serif-bold text-[28px] leading-9 text-ink">
          {title}
        </Text>
        {trailing}
      </View>
      {subtitle ? <Text className="mt-1 text-[13px] text-muted">{subtitle}</Text> : null}
    </View>
  );
}
