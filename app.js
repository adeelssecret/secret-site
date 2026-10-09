import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// TODO: Replace with actual Firebase config from Firebase Console
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Logic for Days Together Counter
// Set the start date (e.g., anniversary)
const startDate = new Date('2023-01-01T00:00:00'); // Update this to real date
const daysCounter = document.getElementById('daysCounter');

function updateCounter() {
    const now = new Date();
    const diffTime = Math.abs(now - startDate);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    daysCounter.innerText = diffDays;
}
updateCounter();
setInterval(updateCounter, 1000 * 60 * 60 * 24); // Update daily

// Button Notification Logic
const notifyBtn = document.getElementById('notifyBtn');
const statusMsg = document.getElementById('statusMsg');

notifyBtn.addEventListener('click', async () => {
    try {
        notifyBtn.disabled = true;
        statusMsg.style.opacity = '1';
        statusMsg.innerText = 'Sending love...';
        statusMsg.style.color = 'var(--text-muted)';
        
        // Save to Firestore. A Cloud Function can trigger on this to send an FCM push notification
        await addDoc(collection(db, "notifications"), {
            type: "miss_you",
            sender: "Adeel", // or Zoha, depending on who uses the app
            timestamp: serverTimestamp()
        });

        statusMsg.innerText = 'Love sent successfully! 💌';
        statusMsg.style.color = 'var(--primary)';
        
        // Haptic feedback if supported
        if (navigator.vibrate) navigator.vibrate(50);
        
        setTimeout(() => {
            statusMsg.style.opacity = '0';
            notifyBtn.disabled = false;
        }, 3000);
    } catch (error) {
        console.error("Error adding document: ", error);
        statusMsg.innerText = 'Something went wrong. Try again?';
        statusMsg.style.color = '#ff3b5c';
        notifyBtn.disabled = false;
    }
});

// Create floating background hearts
function createHearts() {
    const container = document.getElementById('floatingHearts');
    for(let i = 0; i < 15; i++) {
        const heart = document.createElement('div');
        heart.classList.add('floating-heart');
        heart.innerText = ['❤️', '💖', '✨', '💕'][Math.floor(Math.random() * 4)];
        heart.style.left = `${Math.random() * 100}%`;
        heart.style.animationDelay = `${Math.random() * 10}s`;
        heart.style.animationDuration = `${10 + Math.random() * 10}s`;
        container.appendChild(heart);
    }
}
createHearts();

// -----------------------------
// PWA Web Push Notification Setup
// -----------------------------
import { getMessaging, getToken, onMessage } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-messaging.js";

const messaging = getMessaging(app);

// Request permission
async function requestNotificationPermission() {
    try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
            console.log('Notification permission granted.');
            // Get FCM token
            const token = await getToken(messaging, { vapidKey: 'YOUR_PUBLIC_VAPID_KEY_HERE' });
            if (token) {
                console.log('FCM Token:', token);
                // Optionally save this token to Firestore so you can send targeted messages to this user
            }
        }
    } catch (error) {
        console.error('Error getting notification permission:', error);
    }
}
// Automatically request on load, or bind to a separate button if preferred
// requestNotificationPermission();

// Handle incoming messages while app is in foreground
onMessage(messaging, (payload) => {
    console.log('Message received. ', payload);
    // You could show a custom in-app banner here
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
});
