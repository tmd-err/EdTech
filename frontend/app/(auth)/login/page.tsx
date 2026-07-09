'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { loginRequest } from '@/services/auth';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ShieldAlert, AlertCircle } from 'lucide-react'; 

const loginSchema = z.object({
  email: z
    .string()
    .min(1, { message: 'Email address is required' })
    .email({ message: 'Please enter a valid email address' }),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters' }),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  
  const [errorConfig, setErrorConfig] = useState<{ type: 'mismatch' | 'suspended'; message: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormData) => {
    setErrorConfig(null);
    setIsLoading(true);

    try {
      const data = await loginRequest(values.email, values.password);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user_profile', JSON.stringify(data.user));

      const role = data.user.role;
      if (role === 'admin') router.push('/admin');
      else if (role === 'teacher') router.push('/teacher');
      else router.push('/student');
    } catch (err: any) {
      const statusCode = err.response?.status || err.status;
      const apiMessage = err.response?.data?.message || err.message;

      if (statusCode === 403) {
        setErrorConfig({
          type: 'suspended',
          message: apiMessage || 'Your academic access is currently suspended. Please contact an administrator.',
        });
      } else {
        setErrorConfig({
          type: 'mismatch',
          message: apiMessage || 'Invalid credentials. Please check your information and try again.',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 w-screen h-screen grid grid-cols-1 lg:grid-cols-2 overflow-hidden bg-white dark:bg-slate-950 transition-colors duration-200">
      
      <div className="flex items-center justify-center p-6 sm:p-12 md:p-20 bg-white dark:bg-slate-950 h-full overflow-y-auto transition-colors duration-200">
        <div className="w-full max-w-sm space-y-8">
          
          <div className="space-y-3 text-center">
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 transition-colors">
              Welcome back
            </h1>
            <p className="text-base text-slate-500 dark:text-slate-400 max-w-xs mx-auto leading-relaxed transition-colors">
              Enter your credentials to access your academic dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            
            {errorConfig && (
              <Alert 
                variant={errorConfig.type === 'suspended' ? 'default' : 'destructive'} 
                className={`animate-in fade-in slide-in-from-top-1 duration-200 flex gap-2 items-start ${
                  errorConfig.type === 'suspended' 
                    ? 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400' 
                    : ''
                }`}
              >
                {errorConfig.type === 'suspended' ? (
                  <ShieldAlert className="h-4 w-4 mt-0.5 shrink-0 animate-pulse text-amber-500" />
                ) : (
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                )}
                <div>
                  <AlertTitle className="font-bold text-xs uppercase tracking-wider mb-0.5">
                    {errorConfig.type === 'suspended' ? 'Privileged Access Suspended' : 'Authentication Error'}
                  </AlertTitle>
                  <AlertDescription className="text-xs font-medium">
                    {errorConfig.message}
                  </AlertDescription>
                </div>
              </Alert>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email" className={errors.email ? 'text-destructive' : 'text-slate-900 dark:text-slate-200'}>
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="name@school.com"
                {...register('email')}
                className={`transition-all duration-200 ${errors.email ? 'border-destructive focus-visible:ring-destructive' : 'focus-visible:ring-blue-600 dark:bg-slate-900 dark:border-slate-800'}`}
              />
              {errors.email && (
                <p className="text-xs font-medium text-destructive animate-in fade-in duration-150">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className={errors.password ? 'text-destructive' : 'text-slate-900 dark:text-slate-200'}>
                  Password
                </Label>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                {...register('password')}
                className={`transition-all duration-200 ${errors.password ? 'border-destructive focus-visible:ring-destructive' : 'focus-visible:ring-blue-600 dark:bg-slate-900 dark:border-slate-800'}`}
              />
              {errors.password && (
                <p className="text-xs font-medium text-destructive animate-in fade-in duration-150">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-10 bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-200 transition-all duration-200 shadow-sm font-medium cursor-pointer"
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  <span>Signing in...</span>
                </div>
              ) : (
                'Sign in'
              )}
            </Button>
          </form>
        </div>
      </div>

      <div className="relative hidden lg:block overflow-hidden bg-slate-100 dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 transition-colors duration-200">
        <Image
          src="/EdTech.png"
          alt="Login illustration"
          fill
          priority
          className="object-cover"
          sizes="50vw"
        />
      </div>

    </div>
  );
}