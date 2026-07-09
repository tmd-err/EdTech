"use client";

import { useEffect } from "react";
import { getEcho } from "@/lib/echo";
import { toast } from "sonner";
import { BookOpenIcon } from "lucide-react";
import * as React from "react";

export function EchoProvider({ userId }: { userId: number }) {
  useEffect(() => {
    const echo = getEcho();
    if (!echo) return;

    // Listen on the user's specific public channel
    const channelName = `user.${userId}`;
    const channel = echo.channel(channelName);

    channel.listen(".NewExamNotification", (event: any) => {
      // The event object will contain the properties we returned in `toBroadcast`
      toast("New Exam Available", {
        description: `The exam "${event.title}" for ${event.subject} has just been published!`,
        icon: <BookOpenIcon className="h-5 w-5 text-emerald-500" />,
        duration: 8000,
      });
    });

    return () => {
      channel.stopListening(".NewExamNotification");
      echo.leave(channelName);
    };
  }, [userId]);

  return null; // This is a logic-only provider
}
