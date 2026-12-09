import { Outlet } from 'react-router';
import { UnreadProvider } from '../../context/UnreadContext.jsx';
import Sidebar from './Sidebar.jsx';
import { MobileTopBar, MobileTabBar } from './MobileNav.jsx';

// Frame for every logged-in page: navigation around, page content in the middle.
export default function AppLayout() {
  return (
    <UnreadProvider>
      <div className="min-h-screen bg-white text-neutral-900">
        <Sidebar />
        <MobileTopBar />
        <main className="pt-14 pb-16 md:pt-0 md:pb-0 md:pl-[72px] xl:pl-60">
          <Outlet />
        </main>
        <MobileTabBar />
      </div>
    </UnreadProvider>
  );
}
