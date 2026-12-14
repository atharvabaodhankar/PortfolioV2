import { useEffect, useState } from 'react';

// True once the web fonts have loaded, so text is split and measured with the real glyphs
const fontsReady = typeof document !== 'undefined' && document.fonts ? document.fonts.ready : Promise.resolve();
let loaded = false;
fontsReady.then(() => {
  loaded = true;
});

export default function useFontsReady() {
  const [ready, setReady] = useState(loaded);
  useEffect(() => {
    if (ready) return undefined;
    let alive = true;
    fontsReady.then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [ready]);
  return ready;
}
