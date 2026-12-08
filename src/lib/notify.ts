const supported = () => typeof window !== 'undefined' && 'Notification' in window;

export function requestNotificationPermission() {
  if (supported() && Notification.permission === 'default') {
    Notification.requestPermission().catch(() => {});
  }
}

/** Notifica só quando a aba está escondida; com ela visível, o som e a tela bastam. */
export function notify(title: string, body: string) {
  if (!supported() || Notification.permission !== 'granted' || !document.hidden) return;
  try {
    new Notification(title, { body, icon: '/favicon.svg', tag: 'alongai' });
  } catch {
    // Chrome no Android só aceita notificação via service worker
  }
}
