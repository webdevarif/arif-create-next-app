import React from 'react';
import { allPagesMetadata } from '@/lib/seo';
import Hero from './_components/hero';
import Features from '../components/Features';

export const metadata = allPagesMetadata.home;

const HomePage = () => {
  return (
    <React.Fragment>
      <Hero />
      <Features />
      <div className="container">
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Architecto incidunt rem illo iure corrupti ipsa modi ipsam, nesciunt consectetur sapiente adipisci voluptates omnis, culpa eos? Officia, eos accusantium! Voluptatum, itaque!
      </div>
    </React.Fragment>
  );
};

export default HomePage;