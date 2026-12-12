"use client";

import { useState, type CSSProperties } from "react";
import type { CastMember } from "@/data/types";
import { getInitials, hashString } from "@/lib/format";

export function CastAvatar({ member }: { member: CastMember }) {
  const [imageFailed, setImageFailed] = useState(false);
  const hue = hashString(member.name) % 360;
  const hasImage = Boolean(member.photo) && !imageFailed;
  const style = { "--hue": String(hue) } as CSSProperties;

  return (
    <div className="cast-avatar" style={style} aria-hidden="true">
      {hasImage ? (
        // eslint-disable-next-line @next/next/no-img-element -- cast photos are optional external assets with initials as fallback.
        <img src={member.photo} alt="" onError={() => setImageFailed(true)} />
      ) : (
        getInitials(member.name)
      )}
    </div>
  );
}
