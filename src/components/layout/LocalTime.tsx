"use client";

import { useEffect, useState } from "react";

function formatIst() {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "";
  }
}

/** Live India Standard Time clock (rendered after mount to avoid hydration drift). */
export default function LocalTime() {
  const [time, setTime] = useState("--:--");

  useEffect(() => {
    const tick = () => setTime(formatIst());
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className="local-time" aria-label={`Local time in India: ${time} Indian Standard Time`}>
      <i className="local-time__dot" aria-hidden="true" />
      IST {time}
    </span>
  );
}
