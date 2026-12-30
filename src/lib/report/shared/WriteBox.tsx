/**
 * A place to write: a light box that can be typed in when the PDF is open, and written in by hand when it is printed.
 *
 * The typed letters use Helvetica, a font every PDF app has. Left alone, the PDF library ties a field to the last font the
 * page used, and the report's own fonts carry only the letters already on the pages, so typing another one would show a
 * blank. The Canvas below draws nothing: it only sets that font first.
 *
 * `name` is what a screen reader says and what keeps two boxes apart, so it must be different for every box in a report.
 */
import React from 'react';
import { Canvas, TextInput, View } from '@react-pdf/renderer';
import { BOX } from './PageComponents';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type BoxStyle = any;

const setTypingFont = (painter: { font: (name: string) => unknown }): null => { painter.font('Helvetica'); return null; };

export const WRITE_HINT = 'Type in the boxes, or print the page and write.';

export function WriteBox({ name, size = 11, bare = false, style }: {
  name: string;
  size?: 9.5 | 11;
  /** No box of its own, for a table cell. */
  bare?: boolean;
  style?: BoxStyle;
}) {
  return (
    <View style={[bare ? {} : BOX, style]}>
      <Canvas style={{ position: 'absolute', top: 0, left: 0, width: 1, height: 1 }} paint={setTypingFont as never} />
      <TextInput name={name} multiline fontSize={size} style={{ position: 'absolute', top: bare ? 4 : 6, left: 6, right: 6, bottom: 4 }} />
    </View>
  );
}
