import React from 'react';
import { allPagesMetadata } from '@/app/[locale]/lib/seo';
import DashLayout from '@/components/layouts/DashLayout';

import PageContent from './page-content';

export const metadata = allPagesMetadata.settings;

// Main Settings Page
const SettingsPage = () => {
  return (
    <DashLayout className="bg-card" pageTitle="Account Settings">
      <PageContent />
    </DashLayout>
  );
};

export default SettingsPage;