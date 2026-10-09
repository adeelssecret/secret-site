import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp, doc, setDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyADFM5kQn-CHzD1kAeZSNxTUSsLPdC-JWE",
  authDomain: "secret-a320b.firebaseapp.com",
  databaseURL: "https://secret-a320b-default-rtdb.firebaseio.com",
  projectId: "secret-a320b",
  storageBucket: "secret-a320b.firebasestorage.app",
  messagingSenderId: "742744343991",
  appId: "1:742744343991:web:82e5db943abb533b3a1432"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Login Logic
let currentUser = localStorage.getItem('currentUser');
const loginOverlay = document.getElementById('loginOverlay');
let selectedUser = '';

window.selectUser = (user) => {
    selectedUser = user;
    document.getElementById('userSelection').style.display = 'none';
    document.getElementById('passwordSection').style.display = 'block';
    document.getElementById('passwordPrompt').innerText = `Enter password for ${user}:`;
};

window.resetLogin = () => {
    document.getElementById('userSelection').style.display = 'block';
    document.getElementById('passwordSection').style.display = 'none';
    document.getElementById('passwordInput').value = '';
    document.getElementById('loginError').style.opacity = '0';
};

window.checkPassword = () => {
    const pass = document.getElementById('passwordInput').value;
    const errorMsg = document.getElementById('loginError');
    
    if ((selectedUser === 'Zoha' && pass === 'ilyadeel') || 
        (selectedUser === 'Adeel' && pass === 'ily zoha')) {
        currentUser = selectedUser;
        localStorage.setItem('currentUser', currentUser);
        loginOverlay.style.display = 'none';
        
        // Setup push notifications now that we are logged in
        requestNotificationPermission();
    } else {
        errorMsg.innerText = 'Incorrect password! Nice try 😉';
        errorMsg.style.opacity = '1';
    }
};

// Initial state check
if (currentUser) {
    loginOverlay.style.display = 'none';
}

// Logic for Days Together Counter
// Set the start date (e.g., anniversary)
const startDate = new Date('2024-01-01T00:00:00'); // Update this to real date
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
        // If notifications aren't enabled yet, ask for them on this button click!
        if (Notification.permission !== 'granted') {
            await requestNotificationPermission();
        }

        notifyBtn.disabled = true;
        statusMsg.style.opacity = '1';
        statusMsg.innerText = 'Sending love...';
        statusMsg.style.color = 'var(--text-muted)';
        
        // Save to Firestore. A Cloud Function can trigger on this to send an FCM push notification
        await addDoc(collection(db, "notifications"), {
            type: "miss_you",
            sender: currentUser,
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
        statusMsg.innerText = 'Error: ' + error.message;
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

let messaging;
try {
    messaging = getMessaging(app);
} catch (e) {
    console.error("Firebase Messaging failed to initialize. Make sure it is enabled in your Firebase console.", e);
}

// Request permission
async function requestNotificationPermission() {
    if (!messaging) return;
    try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
            console.log('Notification permission granted.');
            // Get FCM token
            const token = await getToken(messaging, { vapidKey: 'BFDQNibQiU4syH3tBVRE79dm8joSrUgeejTsVqjmGR0oklgMDP5bWz4U0ppk78-Le5_-ps6KUC-qdkSxYrl5Zio' });
            if (token) {
                console.log('FCM Token:', token);
                // Save this token to Firestore so you can send targeted messages to this user
                if (currentUser) {
                    await setDoc(doc(db, "users", currentUser), {
                        token: token,
                        updatedAt: serverTimestamp()
                    });
                }
            }
        }
    } catch (error) {
        console.error('Error getting notification permission:', error);
    }
}
// Automatically request on load if already logged in
if (currentUser) {
    requestNotificationPermission();
}

// Handle incoming messages while app is in foreground
if (messaging) {
    onMessage(messaging, (payload) => {
        console.log('Message received. ', payload);
        // You could show a custom in-app banner here
        if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    });
}
