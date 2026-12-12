"use client";

import { useState, type CSSProperties } from "react";
import { castPhotos } from "@/data/cast-photos";
import type { CastMember } from "@/data/types";
import { getInitials, hashString } from "@/lib/format";

export function CastAvatar({ member }: { member: CastMember }) {
  const [imageFailed, setImageFailed] = useState(false);
  const hue = hashString(member.name) % 360;
  const local = castPhotos[member.name];
  const photo = member.photo ?? (local ? `/cast/${local.file}` : undefined);
  const hasImage = Boolean(photo) && !imageFailed;
  const style = { "--hue": String(hue) } as CSSProperties;

  return (
    <div className="cast-avatar" style={style} aria-hidden="true">
      {hasImage ? (
        // eslint-disable-next-line @next/next/no-img-element -- cast photos are local free-licensed files with initials as fallback.
        <img src={photo} alt="" loading="lazy" onError={() => setImageFailed(true)} />
      ) : (
        getInitials(member.name)
      )}
    </div>
  );
}
