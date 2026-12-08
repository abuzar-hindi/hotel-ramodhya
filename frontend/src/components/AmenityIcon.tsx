"use client";

import { useState } from "react";
import Image from "next/image";

interface AmenityIconProps {
  icon: string;
  size: number;
}

export default function AmenityIcon({ icon, size }: AmenityIconProps) {
  const [broken, setBroken] = useState(false);

  if (!icon || broken) {
    return (
      <i
        className="fas fa-concierge-bell"
        aria-hidden="true"
        style={{
          color: "currentColor",
          fontSize: `${Math.round(size * 0.7)}px`,
          lineHeight: 1,
        }}
      />
    );
  }

  return (
    <Image
      src={icon}
      alt=""
      width={size}
      height={size}
      unoptimized
      aria-hidden="true"
      onError={() => setBroken(true)}
    />
  );
}
