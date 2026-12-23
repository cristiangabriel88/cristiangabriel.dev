import { useEffect } from 'react';
import { enableSnap } from '../lib/snap';
import { Hero } from './home/Hero';
import { Statement } from './home/Statement';
import { Collection } from './home/Collection';
import { Ridge } from './home/Ridge';
import { Pack } from './home/Pack';
import { Philosophy } from './home/Philosophy';
import { NotesTeaser } from './home/NotesTeaser';
import { Closing } from './home/Closing';

export function Home() {
  useEffect(() => enableSnap(), []);
  return (
    <>
      <div className="opening">
        <i className="snap-mark" data-snap aria-hidden="true" />
        <Hero />
        <Statement />
      </div>
      <Collection />
      <Ridge />
      <Pack />
      <Philosophy />
      <NotesTeaser />
      <Closing />
    </>
  );
}
