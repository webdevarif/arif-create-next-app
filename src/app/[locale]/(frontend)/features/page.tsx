import React from 'react';
import { allPagesMetadata } from '@/app/[locale]/lib/seo';
import Features from '../components/Features';

export const metadata = allPagesMetadata.features;

const FeaturesPage = () => {
  return (
    <React.Fragment>
        <div className="pt-16 lg:pt-36 block"></div>
      <Features />
    </React.Fragment>
  );
};

export default FeaturesPage;