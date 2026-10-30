const KEY = "ns.visitor.v1";

/** A random browser identifier; never a fingerprint or a replacement for abuse checks. */
export function getVisitorId(): string | undefined {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && /^[0-9a-f-]{36}$/i.test(saved)) return saved;
    const id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
    return id;
  } catch {
    return undefined;
  }
}
