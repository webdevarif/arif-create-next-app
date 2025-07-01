import DashLayout from '@/components/layouts/DashLayout';
import MenuCard from '@/components/app-sidebar/menu-card';

const Dashboard = () => {
  return (
    <DashLayout
      sidebarFooter={<MenuCard />}
    >
      <div>
        <h2 className="text-lg font-semibold md:text-2xl mb-6">Dashboard</h2>
        <div>
          <div>Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quos.</div>
        </div>
      </div>
    </DashLayout>
  );
}

export default Dashboard;