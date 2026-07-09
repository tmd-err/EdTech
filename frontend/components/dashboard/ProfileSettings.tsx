"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ProfileService } from "@/services/profile";
import { ProfileSkeleton } from "./ProfileSkeleton";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  User, 
  KeyRound, 
  Bell, 
  Camera, 
  CheckCircle2, 
  AlertCircle
} from "lucide-react";

const detailsSchema = z.object({
  firstName: z.string().min(1, { message: "First name is required." }),
  lastName: z.string().min(1, { message: "Last name is required." }),
  email: z.string().email({ message: "Provide a valid email destination." }),
});

const passwordSchema = z.object({
  current_password: z.string().min(1, { message: "Current verification password is required." }),
  new_password: z.string().min(6, { message: "Security keys must be at least 6 characters." }),
  new_password_confirmation: z.string().min(1, { message: "Please confirm your password." }),
}).refine((data) => data.new_password === data.new_password_confirmation, {
  message: "Security tokens do not match.",
  path: ["new_password_confirmation"],
});

type DetailsFormData = z.infer<typeof detailsSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;
type ActiveTab = "profile" | "password" | "notifications";

export default function ProfileSettings() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("profile");
  const [isSyncing, setIsSyncing] = useState(true);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  
  const [liveUser, setLiveUser] = useState({ name: "the King", email: "admin@mail.com" });

  const { register: regDetails, handleSubmit: handleDetailsSubmit, reset: resetDetails, setError: setDetailsError, formState: { errors: detailsErrors } } = useForm<DetailsFormData>({
    resolver: zodResolver(detailsSchema),
  });

  const { register: regPassword, handleSubmit: handlePasswordSubmit, reset: resetPassword, setError: setPasswordError, formState: { errors: passwordErrors } } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  });

  useEffect(() => {
    async function synchronizeIdentity() {
      try {
        const res = await ProfileService.getProfile();
        const nameParts = (res.user.name || "the King").split(" ");
        const fName = nameParts[0] || "";
        const lName = nameParts.slice(1).join(" ") || "";

        resetDetails({
          firstName: fName,
          lastName: lName,
          email: res.user.email || "admin@mail.com",
        });
        
        setLiveUser({ name: res.user.name || "the King", email: res.user.email || "admin@mail.com" });
      } catch (err: any) {
        console.error("Identity sync error:", err);
        if (err.status === 401 || err.message?.toLowerCase().includes("unauthenticated")) {
          localStorage.removeItem("user_profile");
          window.location.href = "/login"; 
          return;
        }
        setStatus({ type: "error", msg: "Failed to sync system identity record." });
      } finally {
        setIsSyncing(false);
      }
    }
    synchronizeIdentity();
  }, [resetDetails]);

  const onUpdateDetails = async (values: DetailsFormData) => {
    setStatus(null);
    setLoading(true);
    try {
      const combinedName = `${values.firstName} ${values.lastName}`.trim();
      const res = await ProfileService.updateDetails(combinedName, values.email);
      setStatus({ type: "success", msg: res.message });
      setLiveUser({ name: res.user.name, email: res.user.email });
    } catch (err: any) {
      if (err.errors) {
        Object.keys(err.errors).forEach((key) => {
          setDetailsError(key as any, { type: "server", message: err.errors[key][0] });
        });
      } else {
        setStatus({ type: "error", msg: err.message || "Failed updating parameters." });
      }
    } finally {
      setLoading(false);
    }
  };

  const onUpdatePassword = async (values: PasswordFormData) => {
    setStatus(null);
    setLoading(true);
    try {
      const res = await ProfileService.updatePassword(values);
      setStatus({ type: "success", msg: res.message });
      resetPassword({ current_password: "", new_password: "", new_password_confirmation: "" });
    } catch (err: any) {
      if (err.errors) {
        Object.keys(err.errors).forEach((key) => {
          setPasswordError(key as any, { type: "server", message: err.errors[key][0] });
        });
      } else {
        setStatus({ type: "error", msg: err.message || "Security rotation failed." });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 md:px-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-zinc-100">Account settings</h1>
      </div>

      <div className="flex flex-col md:flex-row items-start gap-8 w-full">
        
        <div className="w-full md:w-72 shrink-0 flex flex-col gap-1 bg-white dark:bg-zinc-950 p-3 rounded-xl border border-slate-200/60 dark:border-zinc-800/60 shadow-sm">
          <button 
            onClick={() => { setActiveTab("profile"); setStatus(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 text-xs font-semibold rounded-lg transition-all text-left ${activeTab === "profile" ? "bg-blue-50 text-blue-600 border-l-[3px] border-blue-600 dark:bg-blue-500/10 dark:text-blue-400" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-zinc-900"}`}
          >
            <User className="h-4 w-4" />
            Profile Settings
          </button>
          
          <button 
            onClick={() => { setActiveTab("password"); setStatus(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 text-xs font-semibold rounded-lg transition-all text-left ${activeTab === "password" ? "bg-blue-50 text-blue-600 border-l-[3px] border-blue-600 dark:bg-blue-500/10 dark:text-blue-400" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-zinc-900"}`}
          >
            <KeyRound className="h-4 w-4" />
            Password
          </button>
          
          <button 
            onClick={() => { setActiveTab("notifications"); setStatus(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 text-xs font-semibold rounded-lg transition-all text-left ${activeTab === "notifications" ? "bg-blue-50 text-blue-600 border-l-[3px] border-blue-600 dark:bg-blue-500/10 dark:text-blue-400" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-zinc-900"}`}
          >
            <Bell className="h-4 w-4" />
            Notifications
          </button>
        </div>

        <div className="flex-1 w-full bg-white dark:bg-zinc-950 border border-slate-200/60 dark:border-zinc-800/60 rounded-xl shadow-sm p-6 md:p-10">
          {status && (
            <Alert className={`mb-6 ${status.type === "success" ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" : "bg-rose-500/10 text-rose-600 border-rose-500/20"}`}>
              <div className="flex gap-2 items-center text-xs font-semibold">
                {status.type === "success" ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                <AlertDescription>{status.msg}</AlertDescription>
              </div>
            </Alert>
          )}

          {isSyncing ? (
            <ProfileSkeleton />
          ) : (
            <>
              {activeTab === "profile" && (
                <div className="space-y-8 w-full max-w-4xl">
                  <div className="flex flex-wrap items-center justify-between gap-4 p-4 border border-emerald-500/15 rounded-xl bg-emerald-500/[0.03] dark:bg-emerald-500/[0.02]">
                    <div className="flex items-center gap-3">
                      <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-200">Account Ecosystem Status</h4>
                        <p className="text-[11px] text-slate-400 font-medium">Your current profile node is active and running without operational flags.</p>
                      </div>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      Active
                    </span>
                  </div>

                  <div className="flex items-center gap-6 pb-2">
                    <div className="relative cursor-pointer group">
                      <div className="h-24 w-24 rounded-full border border-slate-200 bg-slate-100 flex items-center justify-center font-bold text-2xl text-slate-700 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-300 shadow-sm overflow-hidden">
                        {liveUser.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="absolute bottom-0 right-0 h-7 w-7 bg-blue-600 rounded-full border-2 border-white flex items-center justify-center text-white shadow dark:border-zinc-950">
                        <Camera className="h-3 w-3" />
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <Button type="button" className="h-9 px-4 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white cursor-pointer">
                        Upload New
                      </Button>
                      <Button type="button" variant="outline" className="h-9 px-4 text-xs font-bold border-slate-200 text-slate-500 bg-transparent cursor-pointer hover:bg-slate-50">
                        Delete avatar
                      </Button>
                    </div>
                  </div>

                  <form onSubmit={handleDetailsSubmit(onUpdateDetails)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-slate-700 dark:text-zinc-300">First Name <span className="text-rose-500">*</span></Label>
                        <Input type="text" {...regDetails("firstName")} placeholder="First name" className="h-11 text-xs dark:bg-zinc-900 w-full" />
                        {detailsErrors.firstName && <p className="text-xs text-rose-500">{detailsErrors.firstName.message}</p>}
                      </div>

                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-slate-700 dark:text-zinc-300">Last Name <span className="text-rose-500">*</span></Label>
                        <Input type="text" {...regDetails("lastName")} placeholder="Last name" className="h-11 text-xs dark:bg-zinc-900 w-full" />
                        {detailsErrors.lastName && <p className="text-xs text-rose-500">{detailsErrors.lastName.message}</p>}
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <Label className="text-xs font-bold text-slate-700 dark:text-zinc-300">Email Address <span className="text-rose-500">*</span></Label>
                        <Input type="email" {...regDetails("email")} placeholder="examples@gmail.com" className="h-11 text-xs dark:bg-zinc-900 w-full" />
                        {detailsErrors.email && <p className="text-xs text-rose-500">{detailsErrors.email.message}</p>}
                      </div>
                    </div>

                    <div className="pt-2 flex justify-start">
                      <Button type="submit" disabled={loading} className="h-10 px-8 text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer rounded-lg transition-colors shadow-sm">
                        {loading ? "Saving Changes..." : "Save Changes"}
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              {activeTab === "password" && (
                <div className="space-y-4 w-full max-w-xl">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 dark:text-zinc-200">Update Password Token</h3>
                    <p className="text-xs text-slate-400">Rotate security access strings directly into your encrypted workspace account vault.</p>
                  </div>

                  <form onSubmit={handlePasswordSubmit(onUpdatePassword)} className="space-y-4 pt-2">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-slate-700 dark:text-zinc-300">Current Password</Label>
                      <Input type="password" placeholder="••••••••" {...regPassword("current_password")} className="h-11 text-xs dark:bg-zinc-900 w-full" />
                      {passwordErrors.current_password && <p className="text-xs text-rose-500">{passwordErrors.current_password.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-slate-700 dark:text-zinc-300">New Password</Label>
                      <Input type="password" placeholder="••••••••" {...regPassword("new_password")} className="h-11 text-xs dark:bg-zinc-900 w-full" />
                      {passwordErrors.new_password && <p className="text-xs text-rose-500">{passwordErrors.new_password.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-slate-700 dark:text-zinc-300">Confirm New Password</Label>
                      <Input type="password" placeholder="••••••••" {...regPassword("new_password_confirmation")} className="h-11 text-xs dark:bg-zinc-900 w-full" />
                      {passwordErrors.new_password_confirmation && <p className="text-xs text-rose-500">{passwordErrors.new_password_confirmation.message}</p>}
                    </div>

                    <div className="pt-2">
                      <Button type="submit" disabled={loading} className="h-10 px-8 text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer rounded-lg shadow-sm">
                        {loading ? "Rotating Parameters..." : "Save Changes"}
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              {activeTab === "notifications" && (
                <div className="space-y-4 w-full max-w-3xl">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 dark:text-zinc-200">Alert Communications Matrix</h3>
                    <p className="text-xs text-slate-400">Control channels used for system transactions and evaluation reminders.</p>
                  </div>
                  <div className="space-y-3 pt-2">
                    {["Email Alerts on Exam updates", "System Alerts on grading completions", "Security login indicators and login traces"].map((notif, index) => (
                      <label key={index} className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-100 dark:border-zinc-900 bg-slate-50/50 dark:bg-zinc-900/20 cursor-pointer hover:bg-slate-50 transition-colors w-full">
                        <input type="checkbox" defaultChecked={index !== 2} className="h-4 w-4 accent-blue-600 rounded text-white" />
                        <span className="text-xs font-medium text-slate-600 dark:text-zinc-300">{notif}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

      </div>
    </div>
  );
}