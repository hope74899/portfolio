"use client";
import { useEffect } from "react";
export default function RoboStage() {
  useEffect(() => {
    let active = true;
    let dispose: (() => void) | undefined;
    import("./scene").then(({ mountScene }) => {
      if (active) dispose = mountScene();
    });
    return () => {
      active = false;
      dispose?.();
    };
  }, []);
  return (
    <div className="stage">
      <div id="scene" aria-label="Interactive 3D robot and skills globe" />
    </div>
  );
}
