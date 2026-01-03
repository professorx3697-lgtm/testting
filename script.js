/*********************************
 🔥 FIREBASE CONFIG
*********************************/
const firebaseConfig = {
  apiKey: "AIzaSyCaF0U-gGY0r6uUgQ485NDggSPz5rIop7o",
  authDomain: "robos-ca998.firebaseapp.com",
  projectId: "robos-ca998",
  storageBucket: "robos-ca998.firebasestorage.app",
  messagingSenderId: "998701275948",
  appId: "1:998701275948:web:b7f0e41a3e27e78a83ea89",
};

// INIT FIREBASE
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

/*********************************
 🔐 AUTH STATE LISTENER
*********************************/
auth.onAuthStateChanged(user => {
  if (user) {
    showApp(user);
  }
});

/*********************************
 📝 SIGNUP
*********************************/
function signup() {
  if (suPassword.value !== suRePassword.value) {
    alert("Passwords do not match");
    return;
  }

  auth.createUserWithEmailAndPassword(suEmail.value, suPassword.value)
    .then(res => {
      return db.collection("users").doc(res.user.uid).set({
        name: suName.value,
        username: suUsername.value,
        email: suEmail.value,
        country: suCountry.value,
        state: suState.value,
        bio: "",
        link: "",
        createdAt: Date.now()
      });
    })
    .then(() => {
      alert("Signup successful");
      showLogin();
    })
    .catch(err => alert(err.message));
}

/*********************************
 🔑 LOGIN
*********************************/
function login() {
  auth.signInWithEmailAndPassword(liUser.value, liPassword.value)
    .catch(() => alert("Invalid credentials"));
}

/*********************************
 🚪 LOGOUT
*********************************/
function logout() {
  auth.signOut();
  location.reload();
}

/*********************************
 ☁️ CLOUDINARY CONFIG
*********************************/
const CLOUD_NAME = "PASTE_YOUR_CLOUD_NAME";          // 🔁 Replace
const IMAGE_UPLOAD_PRESET = "PASTE_IMAGE_PRESET";    // 🔁 Replace
const VIDEO_UPLOAD_PRESET = "PASTE_VIDEO_PRESET";    // 🔁 Replace

/*********************************
 ☁️ CLOUDINARY UPLOAD
*********************************/
function uploadToCloudinary(file, type) {
  let uploadPreset;
  let resourceType;

  if (type === "image") {
    uploadPreset = IMAGE_UPLOAD_PRESET;
    resourceType = "image";
  } else if (type === "video") {
    uploadPreset = VIDEO_UPLOAD_PRESET;
    resourceType = "video";
  } else {
    throw new Error("Invalid upload type");
  }

  const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${resourceType}/upload`;

  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", uploadPreset);

  return fetch(url, { method: "POST", body: data })
         .then(res => res.json());
}

/*********************************
 🖼️ IMAGE POST
*********************************/
function createImagePost() {
  const file = document.querySelector("#imagePost input[type=file]").files[0];
  if (!file) return alert("Select an image");

  uploadToCloudinary(file, "image")
    .then(res => {
      if (!res.secure_url) throw new Error("Image upload failed");
      return db.collection("posts").add({
        uid: auth.currentUser.uid,
        type: "image",
        url: res.secure_url,
        createdAt: Date.now()
      });
    })
    .then(() => alert("Image posted successfully"))
    .catch(err => alert(err.message));
}

/*********************************
 🎬 REEL POST
*********************************/
function createReelPost() {
  const file = document.querySelector("#reelPost input[type=file]").files[0];
  if (!file) return alert("Select a video");

  uploadToCloudinary(file, "video")
    .then(res => {
      if (!res.secure_url) throw new Error("Video upload failed");
      return db.collection("reels").add({
        uid: auth.currentUser.uid,
        type: "reel",
        url: res.secure_url,
        createdAt: Date.now()
      });
    })
    .then(() => alert("Reel posted successfully"))
    .catch(err => alert(err.message));
}

/*********************************
 🧠 UI FUNCTIONS
*********************************/
function showLogin() {
  signupPage.classList.add("hidden");
  loginPage.classList.remove("hidden");
}

function showApp(user) {
  authContainer.classList.add("hidden");
  app.classList.remove("hidden");

  // 🔥 Login ke baad direct PROFILE tab
  switchTab(4);

  // Load username from Firestore
  db.collection("users").doc(user.uid).get().then(doc => {
    if (doc.exists) profileUsername.innerText = doc.data().username;
  });
}

function switchTab(index) {
  document.querySelectorAll(".tab").forEach((tab, i) => {
    tab.classList.toggle("active", i === index);
  });
}

function openOverlay(type) {
  overlay.innerText = type.toUpperCase();
  overlay.classList.remove("hidden");
  overlay.onclick = () => overlay.classList.add("hidden");
}

function showPostType(type) {
  imagePost.classList.toggle("hidden", type !== "image");
  reelPost.classList.toggle("hidden", type !== "reel");
}
