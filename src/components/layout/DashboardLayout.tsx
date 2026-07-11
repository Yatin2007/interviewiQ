import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useStore } from '@/store/useStore';

export default function DashboardLayout() {
  const user = useStore((state) => state.user);

  // If user is not logged in, redirect them to login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-background text-white font-sans selection:bg-accent/30 selection:text-white">
      {/* Aurora glow effect inside dashboard background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-accent/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-highlight/5 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 flex">
        <Sidebar />
        
        <div className="flex-1 pl-64 min-h-screen flex flex-col">
          <main className="flex-1 pt-8 p-8 md:p-10">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
