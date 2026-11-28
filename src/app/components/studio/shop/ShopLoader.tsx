"use client";
import dynamic from "next/dynamic";

// Loads the record shop on the client only (three.js needs the browser).
const Shop = dynamic(() => import("./Shop"), { ssr: false, loading: () => <p className="city__loading">Membuka toko…</p> });

export default function ShopLoader() {
  return <Shop />;
}
