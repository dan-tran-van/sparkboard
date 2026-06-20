"use client";

import { useEffect, useState } from "react";

export type Orientation = "portrait" | "landscape";

export function useOrientation(): Orientation {
  const [orientation, setOrientation] = useState<Orientation>("portrait");

  useEffect(() => {
    const query = window.matchMedia("(orientation: portrait)");

    const update = () => {
      setOrientation(query.matches ? "portrait" : "landscape");
    };

    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return orientation;
}
