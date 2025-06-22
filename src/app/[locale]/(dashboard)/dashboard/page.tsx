import DashLayout from '@/components/layouts/DashLayout';
import Navbar from '@/components/app-sidebar/navbar';
import MenuCard from '@/components/app-sidebar/menu-card';
import { getDashboardMenusByKeys } from '@/lib/routes';

// Dashboard Menu - Customizable array
const dashMenus = getDashboardMenusByKeys();

const Dashboard = () => {
  return (
    <DashLayout
      sidebar={<Navbar menus={dashMenus} />}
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