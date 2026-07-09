"use client";

import Echo from "laravel-echo";
import Pusher from "pusher-js";

declare global {
  interface Window {
    Pusher: typeof Pusher;
    Echo: Echo<"reverb">;
  }
}

let echoInstance: Echo<"reverb"> | null = null;

export function getEcho(): Echo<"reverb"> | null {
  if (typeof window === "undefined") return null;

  const key = process.env.NEXT_PUBLIC_REVERB_APP_KEY;
  const host = process.env.NEXT_PUBLIC_REVERB_HOST ?? "localhost";
  const port = Number(process.env.NEXT_PUBLIC_REVERB_PORT ?? 8080);
  const scheme = process.env.NEXT_PUBLIC_REVERB_SCHEME ?? "http";

  if (!key) {
    console.warn("NEXT_PUBLIC_REVERB_APP_KEY is not set. WebSocket updates are disabled.");
    return null;
  }

  if (!echoInstance) {
    window.Pusher = Pusher;

    echoInstance = new Echo({
      broadcaster: "reverb",
      key,
      wsHost: host,
      wsPort: port,
      wssPort: port,
      forceTLS: scheme === "https",
      enabledTransports: ["ws", "wss"],
      disableStats: true,
    });

    window.Echo = echoInstance;
  }

  return echoInstance;
}

export function listenForExamExpired(onExpired: (examId: number) => void) {
  const echo = getEcho();
  if (!echo) return () => {};

  const channel = echo.channel("exams");

  channel.listen(".ExamExpired", (event: { examId: number }) => {
    onExpired(event.examId);
  });

  return () => {
    channel.stopListening(".ExamExpired");
    echo.leave("exams");
  };
}
