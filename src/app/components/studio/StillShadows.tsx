"use client";
import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

/** The room barely moves, so its shadows are drawn once instead of every frame (the pendant's
 * shadow alone redraws the whole room six times a frame): after it has loaded, again a moment
 * later for late textures, and whenever `version` changes (a record leaves its ledge). Used by
 * /studio and the home preview. */
export default function StillShadows({ version }: { version?: unknown }) {
  const { gl } = useThree();
  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    const again = window.setTimeout(() => (gl.shadowMap.needsUpdate = true), 1500);
    return () => window.clearTimeout(again);
  }, [gl, version]);
  return null;
}
