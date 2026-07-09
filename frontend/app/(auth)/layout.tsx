import ThemeToggle from '@/components/ThemeToggle';
import React from 'react';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
      <div className="w-full h-screen overflow-hidden">
        <div className="absolute top-4 left-4 z-50">
        <ThemeToggle />
      </div>
        {children}
      </div>
  );
}