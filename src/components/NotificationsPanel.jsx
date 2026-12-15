import { useCallback, useEffect, useState } from "react";
import { readStore, updateNotifications } from "../data/notifications";

export default function NotificationsPanel({ currentUser }) {
  const [notifications, setNotifications] = useState(() => readStore("ml_notifications", []).filter(item => item.userEmail === currentUser?.email));
  const refresh = useCallback(() => setNotifications(readStore("ml_notifications", []).filter(item => item.userEmail === currentUser?.email)), [currentUser?.email]);
  useEffect(() => {
    window.addEventListener("ml-data-updated", refresh);
    window.addEventListener("storage", refresh);
    return () => { window.removeEventListener("ml-data-updated", refresh); window.removeEventListener("storage", refresh); };
  }, [refresh]);
  const unread = notifications.filter(item => !item.read).length;
  const markAll = () => {
    updateNotifications(items => items.map(item => item.userEmail === currentUser.email ? { ...item, read: true } : item));
  };
  return <section className="notifications-panel">
    <div className="notifications-heading"><div><p className="eyebrow">UPDATES</p><h2>Notifications <span className="notification-count">{unread}</span></h2></div>{unread > 0 && <button className="text-button" onClick={markAll}>Mark all read</button>}</div>
    {notifications.length === 0 ? <p className="sub-text notification-empty">You are all caught up. New updates will appear here.</p> : <div className="notification-list">{notifications.slice(0, 12).map(item => <article key={item.id} className={`notification-item ${item.read ? "read" : "unread"}`}><span className={`notification-dot ${item.type}`} /><div><b>{item.title}</b><p>{item.message}</p><time>{new Date(item.createdAt).toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short" })}</time></div></article>)}</div>}
  </section>;
}
