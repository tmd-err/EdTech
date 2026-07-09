"use client"

import * as React from "react"
import { Bell } from "lucide-react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { apiFetch } from "@/lib/api"
import { cn } from "@/lib/utils"

interface Notification {
  id: string;
  data: {
    exam_id: number;
    title: string;
    subject: string;
    message: string;
    type: string;
  };
  read_at: string | null;
  created_at: string;
}

export function NotificationBell() {
  const [notifications, setNotifications] = React.useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = React.useState(0)
  const [isOpen, setIsOpen] = React.useState(false)
  const router = useRouter()

  const fetchNotifications = React.useCallback(async () => {
    try {
      const response = await apiFetch("/student/notifications")
      setNotifications(response.data.notifications)
      setUnreadCount(response.data.unread_count)
    } catch (error) {
      console.error("Failed to fetch notifications", error)
    }
  }, [])

  React.useEffect(() => {
    fetchNotifications()
    // Optionally poll every 60 seconds
    const interval = setInterval(fetchNotifications, 60000)
    return () => clearInterval(interval)
  }, [fetchNotifications])

  const handleRead = async (id: string, examId: number) => {
    try {
      await apiFetch(`/student/notifications/${id}/read`, { method: "PATCH" })
      // Optimistic update
      setNotifications((prev) => 
        prev.map((n) => n.id === id ? { ...n, read_at: new Date().toISOString() } : n)
      )
      setUnreadCount((prev) => Math.max(0, prev - 1))
      setIsOpen(false)
      // Navigate to exam page
      router.push(`/student/exams`)
    } catch (error) {
      console.error("Failed to mark notification as read", error)
    }
  }

  const handleReadAll = async () => {
    try {
      await apiFetch(`/student/notifications/read-all`, { method: "PATCH" })
      setNotifications((prev) => 
        prev.map((n) => ({ ...n, read_at: new Date().toISOString() }))
      )
      setUnreadCount(0)
    } catch (error) {
      console.error("Failed to mark all as read", error)
    }
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" className="relative rounded-lg w-9 h-9 border-slate-200 dark:border-slate-800 transition-colors">
          <Bell className="h-[1.2rem] w-[1.2rem] text-slate-900 dark:text-slate-100" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
          <span className="sr-only">Notifications</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between px-4 py-2">
          <DropdownMenuLabel className="p-0 font-heading text-base">Notifications</DropdownMenuLabel>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={handleReadAll} className="text-xs h-auto p-0 text-muted-foreground hover:text-foreground font-heading">
              Tout marquer comme lu
            </Button>
          )}
        </div>
        <DropdownMenuSeparator />
        <div className="max-h-[300px] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="py-6 text-center text-sm text-muted-foreground">
              Aucune notification
            </div>
          ) : (
            notifications.map((notification) => (
              <DropdownMenuItem 
                key={notification.id} 
                className={cn(
                  "flex flex-col items-start gap-1 p-4 cursor-pointer",
                  !notification.read_at && "bg-muted/50 font-medium"
                )}
                onClick={() => handleRead(notification.id, notification.data.exam_id)}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-sm font-heading line-clamp-1">{notification.data.title}</span>
                  {!notification.read_at && (
                    <span className="flex h-2 w-2 rounded-full bg-primary shrink-0" />
                  )}
                </div>
                <span className="text-xs text-muted-foreground line-clamp-2">
                  {notification.data.message}
                </span>
                <span className="text-[10px] text-muted-foreground mt-1">
                  {new Date(notification.created_at).toLocaleDateString()}
                </span>
              </DropdownMenuItem>
            ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
