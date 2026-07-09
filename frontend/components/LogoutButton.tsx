'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { logoutRequest } from '@/services/auth';

export default function LogoutButton() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    // Prevent double clicking while processing
    if (isLoggingOut) return;
    
    setIsLoggingOut(true);

    try {
      // 1. Tell Laravel to invalidate the token database record
      await logoutRequest();
    } catch (error) {
      // If the token was already dead on the server, we still want to log out locally
      console.warn('Backend token invalidation skipped or failed:', error);
    } finally {
      // 2. Wipe client cache completely
      localStorage.removeItem('token');
      localStorage.removeItem('user_profile');

      // 3. Kick them back out to the authorization entrance
      router.push('/login');
    }
  };

  return (
    <button
      onClick={handleLogout}
      disabled={isLoggingOut}
      className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100 disabled:opacity-50"
    >
      {isLoggingOut ? (
        <>
          <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
          <span>Leaving...</span>
        </>
      ) : (
        <>
          {/* Simple Clean Logout SVG Icon */}
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength="1"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
          </svg>
          <span>Sign Out</span>
        </>
      )}
    </button>
  );
}