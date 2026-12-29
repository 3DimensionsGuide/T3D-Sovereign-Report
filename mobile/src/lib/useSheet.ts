import { useEffect, useState } from 'react';
import { Image, type ImageRef } from 'expo-image';

/**
 * A sheet of pictures, unpacked for as long as `wanted` is true and handed back the moment it is not. Sheets are large
 * once unpacked, so only the page being looked at should ask for one. Null until it is ready, and if it cannot be read.
 */
export function useSheet(source: number, wanted: boolean): ImageRef | null {
  const [sheet, setSheet] = useState<ImageRef | null>(null);
  useEffect(() => {
    if (!wanted) return undefined;
    let live = true;
    let held: ImageRef | null = null;
    Image.loadAsync(source)
      .then((ref) => {
        if (!live) { ref.release(); return; }
        held = ref;
        setSheet(ref);
      })
      .catch(() => undefined); // The still picture stays, and the next visit tries again.
    return () => {
      live = false;
      setSheet(null);
      // After the layers that draw it have gone.
      setTimeout(() => held?.release(), 0);
    };
  }, [source, wanted]);
  return sheet;
}
