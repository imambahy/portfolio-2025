"use client";
import dynamic from "next/dynamic";

// The studio runs on the client only (three.js needs the browser).
const Walk = dynamic(() => import("./Walk"), { ssr: false, loading: () => <p className="walk__loading label">Opening the studio…</p> });

export default function WalkLoader() {
  return <Walk />;
}
