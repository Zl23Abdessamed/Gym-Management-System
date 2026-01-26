// src/components/layouts/MainLayout.tsx

import React from 'react';
import { Outlet, useNavigate } from '@tanstack/react-router';
import { userApi } from '../../utils/user';
import type { UserRole } from '../../types/types';
import { useQuery } from '@tanstack/react-query';
import Sidebar from '../../components/Main/Sidebar';

const MainLayout: React.FC = () => {
  const navigate = useNavigate();
  
  // Get current user
  const { data: user } = useQuery({
    queryKey: ['me'],
    queryFn: userApi.getCurrentUser,
  });

  const handleLogout = async () => {
    try {
      // Add your logout logic here
      // await userApi.logout();
      
      // Clear query cache
      // queryClient.clear();
      
      // Navigate to login
      navigate({ to: '/auth/login' });
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (!user) {
    return null; // or a loading spinner
  }
  // Normalize numeric roles (0,1,2) into string UserRole so Sidebar always receives a string
  const roleMap: Record<number, UserRole> = {
    0: 'Owner',
    1: 'Coach',
    2: 'Member',
  };

  let userRole: UserRole = user.role as any;
  if (typeof user.role === 'number') {
    userRole = roleMap[user.role] ?? 'Member';
    (user as any).role = userRole; // update user object for downstream use
    // eslint-disable-next-line no-console
    console.warn('[MainLayout] Normalized numeric role to string role:', userRole);
  }

  return (
    <div className="flex min-h-screen bg-zinc-950">
      <Sidebar userRole={userRole} onLogout={handleLogout} />
      
      {/* Main Content Area - with proper margin for sidebar */}
      <main className="flex-1 min-h-screen lg:ml-0">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;