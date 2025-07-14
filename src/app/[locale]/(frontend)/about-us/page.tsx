import React from 'react';
import { allPagesMetadata } from '@/app/[locale]/lib/seo';
import AboutUs from '../components/AboutUs';

export const metadata = allPagesMetadata.aboutUs;

const AboutUsPage = () => {
  return (
    <React.Fragment>
        <div className="pt-16 lg:pt-36 block"></div>
      <AboutUs />
    </React.Fragment>
  );
};

export default AboutUsPage;