import { useSession } from 'next-auth/react';
import DashLayout from '@/components/layouts/DashLayout';
import PageContent from './page-content';
import { allPagesMetadata } from '@/app/[locale]/lib/seo';

export const metadata = allPagesMetadata.management;

const ManagementPage = () => {
  return (
    <DashLayout
      pageTitle="Unified Management"
      className="bg-card">
      <div className="p-4 lg:p-5">
        <PageContent />
      </div>
    </DashLayout>
  );
};

export default ManagementPage;
