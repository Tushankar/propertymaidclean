/** Site-wide notifications. Call `toast.success/error/info` from any client component. */

export type ToastTone = "success" | "error" | "info";

export type ToastItem = { id: number; tone: ToastTone; message: string };

const MAX_VISIBLE = 3;
const EMPTY: ToastItem[] = [];

let items: ToastItem[] = EMPTY;
let nextId = 1;
const listeners = new Set<() => void>();

function emit(next: ToastItem[]) {
  items = next;
  listeners.forEach((listener) => listener());
}

function push(tone: ToastTone, message: string) {
  // Repeating a message replaces it, so repeated clicks do not stack copies.
  const others = items.filter((item) => item.message !== message);
  emit([...others, { id: nextId++, tone, message }].slice(-MAX_VISIBLE));
}

export const toast = {
  success: (message: string) => push("success", message),
  error: (message: string) => push("error", message),
  info: (message: string) => push("info", message),
};

export function dismissToast(id: number) {
  emit(items.filter((item) => item.id !== id));
}

export function subscribeToasts(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getToasts = () => items;
export const getServerToasts = () => EMPTY;
