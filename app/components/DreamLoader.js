'use client';

import { useEffect, useState } from 'react';
import CrescentMoon from './CrescentMoon';

const CAPTIONS = [
  'Gathering moonbeams…',
  'Whispering to the stars…',
  'Painting the first dream…',
  'Tucking in the meadow…',
  'Brewing a sleepy hush…',
];

export default function DreamLoader() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setIndex((i) => (i + 1) % CAPTIONS.length),
      4000
    );
    return () => clearInterval(id);
  }, []);

  return (
    <div className="dream-loader" role="status" aria-live="polite">
      <div className="dream-loader-moon">
        <CrescentMoon size={150} />
      </div>
      <div className="dream-loader-caption" key={index}>
        {CAPTIONS[index]}
      </div>
    </div>
  );
}
