
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { SidebarProvider, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip'; 
import { AdminSidebar } from '@/components/admin-sidebar';
import { TeacherSidebar } from '@/components/teacher-sidebar';
import { StudentSidebar } from '@/components/student-sidebar';
import ThemeToggle from '@/components/ThemeToggle';
import { apiFetch } from '@/lib/api';  
import { GlobalOmnibar } from '@/components/dashboard/GlobalOmnibar';
import { NotificationBell } from '@/components/notification-bell';
import { EchoProvider } from '@/components/providers/EchoProvider';

const ROLE_ROUTES: Record<string, string> = {
  admin: '/admin',
  teacher: '/teacher',
  student: '/student',
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function checkSecurityClearance() {
      const token = localStorage.getItem('token');
      const profileString = localStorage.getItem('user_profile');

      // 1. Initial Local State Check
      if (!token || !profileString) {
        if (isMounted) {
          localStorage.clear();
          router.push('/login');
        }
        return;
      }

      try {
        const localUser = JSON.parse(profileString);
        const localRole = localUser.role;

        if (isMounted) {
          setUserId(localUser.id);
        }

        const verifiedDbUser = await apiFetch('/user', { method: 'GET' });

        if (verifiedDbUser.role !== localRole) {
          console.error("Security Mismatch: Local role signature does not match database record.");
          if (isMounted) {
            localStorage.clear();
            window.location.href = '/login';  
          }
          return;
        }

        const targetedRouteSegment = Object.values(ROLE_ROUTES).find(route => 
          pathname.startsWith(route)
        );

        if (targetedRouteSegment && !pathname.startsWith(ROLE_ROUTES[localRole])) {
          if (isMounted) {
            router.push(ROLE_ROUTES[localRole]);
          }
        } else {
          if (isMounted) {
            setIsAuthorized(true);
          }
        }
      } catch (error) {
        console.error("Security verification failed:", error);
        if (isMounted) {
          localStorage.clear();
          window.location.href = '/login';
        }
      }
    }

    checkSecurityClearance();

    return () => {
      isMounted = false;
    };
  }, [pathname, router]);

  // if (!isAuthorized) {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-gray-950 transition-colors">
  //       <div className="flex flex-col items-center gap-2">
  //         <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
  //         <p className="text-xs text-slate-500 font-medium tracking-wide">Verifying backend identity clearance...</p>
  //       </div>
  //     </div>
  //   );
  // }

  return (
    <SidebarProvider>
      {userId && <EchoProvider userId={userId} />}
      <TooltipProvider delayDuration={0}>
        <div className="flex w-screen h-screen overflow-hidden bg-slate-50 dark:bg-gray-950 text-slate-900 dark:text-slate-50 transition-colors duration-200">
          
          {pathname.startsWith('/admin') && <AdminSidebar />}
          {pathname.startsWith('/teacher') && <TeacherSidebar />}
          {pathname.startsWith('/student') && <StudentSidebar />}

          <SidebarInset className="overflow-hidden">
            
            <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 flex items-center justify-between px-6 shrink-0 transition-colors">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900" />
                <div className="h-4 w-[1px] bg-slate-200 dark:bg-slate-800" />
                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Espace de Gestion
                </span>
              </div>
              
              <div className="flex items-center gap-4">
                <GlobalOmnibar />
                {isAuthorized && typeof window !== "undefined" && JSON.parse(localStorage.getItem('user_profile') || '{}').role === 'student' && (
                  <NotificationBell />
                )}
                <ThemeToggle />
              </div>
            </header>

            <main className="flex-1 overflow-y-auto p-6 md:p-8">
              {children}
            </main>

          </SidebarInset>
        </div>
      </TooltipProvider>
    </SidebarProvider>
  );
}