import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { ScreenHeader } from '@/components/screen-header';
import {
  applyTheme,
  DEFAULT_PREFERENCES,
  getPreferences,
  savePreferences,
  type Preferences,
  type TextSize,
  type ThemeChoice,
} from '@/lib/preferences';

const SIZES: { value: TextSize; label: string }[] = [
  { value: 'small', label: 'Pequeño' },
  { value: 'normal', label: 'Normal' },
  { value: 'large', label: 'Grande' },
];

const THEMES: { value: ThemeChoice; label: string }[] = [
  { value: 'system', label: 'Sistema' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
];

function Choices<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <View className="ml-3 flex-row gap-1">
      {options.map((option) => {
        const active = option.value === value;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(option.value)}
            hitSlop={4}
            className={`min-h-11 justify-center rounded border px-3 ${
              active ? 'border-accent bg-accent' : 'border-rule'
            }`}>
            <Text className={`text-[13px] font-semibold ${active ? 'text-paper' : 'text-muted'}`}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const version = Constants.expoConfig?.version ?? '1.0.0';
  const [updateState, setUpdateState] = useState<'idle' | 'checking' | 'up-to-date'>('idle');
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      getPreferences().then((saved) => {
        if (active) setPreferences(saved);
      });

      return () => {
        active = false;
      };
    }, [])
  );

  const update = (patch: Partial<Preferences>) => {
    const next = { ...preferences, ...patch };

    setPreferences(next);
    applyTheme(next.theme);
    void savePreferences(next).catch(() => {});
  };

  const checkForUpdates = async () => {
    if (!Updates.isEnabled) {
      Alert.alert('Actualizaciones', 'No disponible en este entorno.');
      return;
    }

    setUpdateState('checking');

    try {
      const update = await Updates.checkForUpdateAsync();

      if (!update.isAvailable) {
        setUpdateState('up-to-date');
        return;
      }

      await Updates.fetchUpdateAsync();
      await Updates.reloadAsync();
    } catch {
      setUpdateState('idle');
      Alert.alert('Actualizaciones', 'No se pudo buscar la actualización. Inténtalo de nuevo.');
    }
  };

  const clearPosition = () => {
    Alert.alert('Borrar posición de lectura', 'La app olvidará el versículo donde te quedaste.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar',
        style: 'destructive',
        onPress: () => {
          void AsyncStorage.removeItem('reading-position').catch(() => {});
        },
      },
    ]);
  };

  return (
    <View className="flex-1 bg-paper" style={{ paddingTop: insets.top }}>
      <ScreenHeader title="Ajustes" />
      <View className="mt-6 px-5">
        <Text className="text-[13px] font-semibold text-muted">Lectura</Text>
        <View className="mt-1 flex-row items-center justify-between border-b border-rule py-2">
          <Text className="text-[15px] text-ink">Tamaño</Text>
          <Choices
            options={SIZES}
            value={preferences.textSize}
            onChange={(textSize) => update({ textSize })}
          />
        </View>

        <Text className="pt-7 text-[13px] font-semibold text-muted">Apariencia</Text>
        <View className="mt-1 flex-row items-center justify-between border-b border-rule py-2">
          <Text className="text-[15px] text-ink">Tema</Text>
          <Choices
            options={THEMES}
            value={preferences.theme}
            onChange={(theme) => update({ theme })}
          />
        </View>

        <Text className="pt-7 text-[13px] font-semibold text-muted">Acerca de</Text>
        <View className="flex-row items-center justify-between border-b border-rule py-4">
          <Text className="text-[15px] text-ink">Versión</Text>
          <Text className="text-[15px] text-muted">{version}</Text>
        </View>
        <View className="border-b border-rule py-4">
          <Text className="text-[15px] text-ink">Traducción</Text>
          <Text className="mt-0.5 text-[13px] text-muted">Reina-Valera 1909 · dominio público</Text>
        </View>

        <Text className="pt-7 text-[13px] font-semibold text-muted">Datos</Text>
        <Pressable
          accessibilityRole="button"
          className="min-h-11 justify-center border-b border-rule"
          onPress={clearPosition}>
          <Text className="text-[15px] text-accent">Borrar posición de lectura</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={updateState === 'checking'}
          className="min-h-11 justify-center border-b border-rule"
          onPress={checkForUpdates}>
          <Text className={`text-[15px] text-accent ${updateState === 'checking' ? 'opacity-60' : ''}`}>
            {updateState === 'checking' ? 'Buscando...' : 'Buscar actualizaciones'}
          </Text>
        </Pressable>
        {updateState === 'up-to-date' ? (
          <Text className="py-2 text-[13px] text-muted">Ya estás al día</Text>
        ) : null}
      </View>
    </View>
  );
}
