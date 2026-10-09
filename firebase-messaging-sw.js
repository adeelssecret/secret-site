importScripts('https://www.gstatic.com/firebasejs/10.8.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.1/firebase-messaging-compat.js');

const firebaseConfig = {
  apiKey: "AIzaSyADFM5kQn-CHzD1kAeZSNxTUSsLPdC-JWE",
  authDomain: "secret-a320b.firebaseapp.com",
  databaseURL: "https://secret-a320b-default-rtdb.firebaseio.com",
  projectId: "secret-a320b",
  storageBucket: "secret-a320b.firebasestorage.app",
  messagingSenderId: "742744343991",
  appId: "1:742744343991:web:82e5db943abb533b3a1432"
};

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    console.log('[firebase-messaging-sw.js] Received background message ', payload);
    const notificationTitle = payload.notification.title || 'Miss You!';
    const notificationOptions = {
        body: payload.notification.body || 'Adeel sent you love 💌',
        icon: '/floating-heart.png'
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
});
