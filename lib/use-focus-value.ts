import { useCallback, useState, type DependencyList } from 'react';
import { useFocusEffect } from 'expo-router';

/**
 * Value loaded again every time the screen gains focus, plus its setter for local
 * changes. `deps` are what the loader reads, so it reloads when they change.
 */
export function useFocusValue<T>(
  load: () => Promise<T>,
  initial: T,
  deps: DependencyList = []
): [T, (next: T) => void] {
  const [value, setValue] = useState(initial);
  const run = useCallback(load, deps);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      run().then(
        (next) => {
          if (active) setValue(next);
        },
        () => {}
      );

      return () => {
        active = false;
      };
    }, [run])
  );

  return [value, setValue];
}
