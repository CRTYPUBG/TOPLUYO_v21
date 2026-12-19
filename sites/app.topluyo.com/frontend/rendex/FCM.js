function InitNotification() {

  /* ---------- Helpers ---------- */

  function urlBase64ToUint8Array(base64String) {
    const padding = "=".repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const rawData = atob(base64);
    return Uint8Array.from([...rawData].map(c => c.charCodeAt(0)));
  }

  function requestPermission() {
    if (Notification.permission === "denied") {
      console.warn("Bildirimler tarayıcıdan engellenmiş.");
      return Promise.reject("permission_denied");
    }

    if (Notification.permission === "default") {
      return Notification.requestPermission();
    }

    return Promise.resolve("granted");
  }

  function unregisterServiceWorkers() {
    return navigator.serviceWorker
      .getRegistrations()
      .then(regs => Promise.all(regs.map(r => r.unregister())));
  }

  function getVapidKey() {
    return Route.api({ api: "/!api/notification/get/push/key" })
      .then(res => {
        if (res.status !== "success" || !res.data) {
          throw "vapid_key_not_found";
        }
        return res.data;
      });
  }

  function registerAndSubscribe(vapidKey) {
    return navigator.serviceWorker
      .register("/~sw-"+SW_VERSION+".js")
      .then(() => {
        return navigator.serviceWorker.ready;
      })
      .then(reg => {
        return reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidKey)
        });
      });
  }

  function saveSubscription(sub) {
    sub = JSON.parse(JSON.stringify(sub))
    console.log("Push subscription:", sub);
    window.sub = sub
    return Route.api({
      api: "/!api/notification/set/push/endpoint",
      data: {
        endpoint: `${sub.endpoint};;${sub.keys.p256dh};;${sub.keys.auth}`
      }
    }).then(e=>{
      Route.api({"api": "/!api/user/notification/info", "setify":"user/notification/info"})
    })
  }

  /* ---------- Flow ---------- */

  unregisterServiceWorkers()
    .then(() => requestPermission())
    .then(permission => {
      if (permission !== "granted") {
        throw "permission_not_granted";
      }
      return getVapidKey();
    })
    .then(vapidKey => registerAndSubscribe(vapidKey))
    .then(sub => saveSubscription(sub))
    .catch(err => {
      if (err !== "permission_denied") {
        console.error("Notification init error:", err);
      }
    });
}
