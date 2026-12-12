"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useWatch } from "@/components/watch-provider";

const messages: Record<string, string> = {
  unavailable: "ورود با پاد در حال حاضر فعال نیست. کمی بعد دوباره تلاش کنید.",
  cancelled: "ورود لغو شد.",
  failed: "ورود با پاد کامل نشد. دوباره تلاش کنید.",
  expired: "زمان ورود به پایان رسید. دوباره تلاش کنید.",
};

function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return "?";
  }

  return parts.length === 1
    ? parts[0].slice(0, 1)
    : `${parts[0].slice(0, 1)}${parts[parts.length - 1].slice(0, 1)}`;
}

function sourceSubscribe(): () => void {
  return () => undefined;
}

function readReason(): string | null {
  return new URLSearchParams(window.location.search).get("auth");
}

function serverReason(): string | null {
  return null;
}

export function AccountMenu() {
  const { ready, status, user, loginEnabled } = useWatch();
  const pathname = usePathname() || "/";
  const reason = useSyncExternalStore(sourceSubscribe, readReason, serverReason);
  const [dismissed, setDismissed] = useState(false);
  const notice = reason && !dismissed ? (messages[reason] ?? messages.failed) : null;

  useEffect(() => {
    if (!reason) {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    params.delete("auth");
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
    );
  }, [reason]);

  if (!notice && (!ready || !loginEnabled)) {
    return null;
  }

  const loginHref = `/api/auth/login?redirect=${encodeURIComponent(pathname)}`;

  return (
    <div className="account">
      {notice ? (
        <p className="account__notice" role="status">
          {notice}
          <button type="button" className="account__notice-close" onClick={() => setDismissed(true)} aria-label="بستن پیام">
            ×
          </button>
        </p>
      ) : null}

      {user && status === "authenticated" ? (
        <div className="account__user">
          <span className="account__avatar" aria-hidden="true">
            <span className="account__initials">{initials(user.name)}</span>
            {user.picture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.picture}
                alt=""
                referrerPolicy="no-referrer"
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.remove();
                }}
              />
            ) : null}
          </span>
          <span className="account__name">{user.name}</span>
          <form action={`/api/auth/logout?redirect=${encodeURIComponent(pathname)}`} method="post">
            <button type="submit" className="account__logout">
              خروج
            </button>
          </form>
        </div>
      ) : loginEnabled ? (
        <a className="header-cta account__login" href={loginHref}>
          ورود با پاد
        </a>
      ) : null}
    </div>
  );
}
