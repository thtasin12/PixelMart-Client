"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "pixelmart-cart-v1";
const EVENT_NAME = "pixelmart-cart-change";

function readCart(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === "string"))].slice(0, 20) : [];
  } catch { return []; }
}

function writeCart(items: string[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 20)));
  window.dispatchEvent(new Event(EVENT_NAME));
}

export function useCart() {
  const [items, setItems] = useState<string[]>([]);
  useEffect(() => {
    const update = () => setItems(readCart());
    update();
    window.addEventListener(EVENT_NAME, update);
    window.addEventListener("storage", update);
    return () => { window.removeEventListener(EVENT_NAME, update); window.removeEventListener("storage", update); };
  }, []);
  const add = useCallback((id: string) => { const next = [...new Set([...readCart(), id])].slice(0, 20); writeCart(next); }, []);
  const remove = useCallback((id: string) => writeCart(readCart().filter((item) => item !== id)), []);
  const clear = useCallback(() => writeCart([]), []);
  return { items, count: items.length, add, remove, clear };
}
