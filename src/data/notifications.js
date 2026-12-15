export function readStore(key, fallback = []) {
  try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
  catch { return fallback; }
}

export function addNotification({ userEmail, role, title, message, type = "info", meta = {} }) {
  if (!userEmail) return;
  const notifications = readStore("ml_notifications", []);
  notifications.unshift({ id: `notice-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, userEmail, role, title, message, type, meta, read: false, createdAt: new Date().toISOString() });
  localStorage.setItem("ml_notifications", JSON.stringify(notifications));
  window.dispatchEvent(new Event("ml-data-updated"));
  window.dispatchEvent(new Event("ml-data-changed"));
}

export function updateNotifications(updater) {
  const updated = updater(readStore("ml_notifications", []));
  localStorage.setItem("ml_notifications", JSON.stringify(updated));
  window.dispatchEvent(new Event("ml-data-updated"));
  window.dispatchEvent(new Event("ml-data-changed"));
}
