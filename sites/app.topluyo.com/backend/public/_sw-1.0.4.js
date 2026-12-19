self.addEventListener("push", event => {
  let data = {};

  if (event.data) {
    data = event.data.json();
  }

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true })
      .then(clientsList => {

        const hasVisibleClient = clientsList.some(
          client => client.visibilityState === "visible"
        );

        // 🔴 Aktif sekme varsa bildirim gösterme
        if (hasVisibleClient) {
          return Promise.resolve();
        }

        // 🟢 Diğer tüm durumlarda göster
        return self.registration.showNotification(
          data.title || "Bildirim",
          {
            body: data.body || "Yeni mesaj",
            icon: data.icon || "/_logo.svg",
            badge: data.badge || "/_logo.svg",
            data: data.url || "/"
          }
        );
      })
  );
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data)
  );
});
