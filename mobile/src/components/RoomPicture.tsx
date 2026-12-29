import { createContext, useContext, useEffect, useState } from 'react';
import { AppState, StyleSheet } from 'react-native';
import { Image } from 'expo-image';

/** False while the page this is drawn on should let go of its large pictures. Screen sets it. */
export const PicturesContext = createContext(true);

/**
 * True from the moment the app leaves the screen (or the phone runs short of memory) until it is opened again. The
 * tabs nobody is looking at give up their pictures then, and have them back before anyone can return to them. While
 * the app is in use every tab keeps its pictures, so changing tabs never shows a dark page.
 */
export function useAppAway(): boolean {
  const [away, setAway] = useState(false);
  useEffect(() => {
    const change = AppState.addEventListener('change', (s) => {
      if (s === 'background') setAway(true);
      else if (s === 'active') setAway(false);
    });
    const low = AppState.addEventListener('memoryWarning', () => setAway(true));
    return () => { change.remove(); low.remove(); };
  }, []);
  return away;
}

/** One of a page's large pictures, filling its box. Decorative. */
export function RoomPicture({ source }: { source: number }) {
  if (!useContext(PicturesContext)) return null;
  return <Image source={source} style={StyleSheet.absoluteFill} contentFit="fill" />;
}
