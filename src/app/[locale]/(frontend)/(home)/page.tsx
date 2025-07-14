import React from 'react';
import { allPagesMetadata } from '@/app/[locale]/lib/seo';
import Hero from './_components/hero';
import Features from '../components/Features';
import AboutUs from '../components/AboutUs';
import Pricing from '../components/Pricing';

export const metadata = allPagesMetadata.home;

const HomePage = () => {
  return (
    <React.Fragment>
      <Hero />
      <AboutUs />
      <Features />
      <Pricing />
    </React.Fragment>
  );
};

export default HomePage;