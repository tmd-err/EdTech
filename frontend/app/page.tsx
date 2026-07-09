"use client"

import { useEffect } from "react"

export default function RootPage() {
  useEffect(() => {
    console.log("RootPage: checking authentication status...");
    const token = localStorage.getItem("token")
    const profileStr = localStorage.getItem("user_profile")

    if (!token || !profileStr) {
      console.log("RootPage: no token or profile found. Redirecting to /login...");
      window.location.href = "/login"
      return
    }

    try {
      const user = JSON.parse(profileStr)
      const role = user?.role
      console.log("RootPage: user profile parsed successfully. Role is:", role);

      if (role === "admin") {
        window.location.href = "/admin"
      } else if (role === "teacher") {
        window.location.href = "/teacher"
      } else if (role === "student") {
        window.location.href = "/student"
      } else {
        console.warn("RootPage: unknown role, clearing localStorage and redirecting to /login...");
        localStorage.clear()
        window.location.href = "/login"
      }
    } catch (e) {
      console.error("RootPage: error parsing user profile, clearing localStorage and redirecting to /login...", e);
      localStorage.clear()
      window.location.href = "/login"
    }
  }, [])

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-zinc-950">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-700 border-t-zinc-200" />
        <p className="text-sm text-zinc-400 font-medium tracking-wide">Redirection...</p>
      </div>
    </div>
  )
}