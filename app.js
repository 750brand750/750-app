const AUTH_DB_KEY = "p750_registered_users_v1";
const ACTIVE_USER_KEY = "p750_active_session_v1";

const loginForm = document.getElementById("loginForm");
const fullNameInput = document.getElementById("fullNameInput");
const uniqueIdInput = document.getElementById("uniqueIdInput");
const mobileInput = document.getElementById("mobileInput");
const sendOtpBtn = document.getElementById("sendOtpBtn");
const otpBox = document.getElementById("otpBox");
const otpCodeInput = document.getElementById("otpCodeInput");
const verifyOtpBtn = document.getElementById("verifyOtpBtn");
const passwordInput = document.getElementById("passwordInput");
const googleLoginBtn = document.getElementById("googleLoginBtn");
const sessionBanner = document.getElementById("sessionBanner");
const authFeedback = document.getElementById("authFeedback");

let generatedOtp = "";
let isOtpVerified = false;

function setFeedback(msg, kind = "") {
  authFeedback.className = kind ? `feedback-text ${kind}` : "feedback-text";
  authFeedback.textContent = msg;
}

function normalizeHandle(raw) {
  let clean = (raw || "").trim().toLowerCase().replace(/\s+/g, "_");
  if (!clean) return "";
  if (!clean.startsWith("@")) clean = "@" + clean;
  return clean.replace(/[^@a-z0-9_]/g, "");
}

function getUsersDb() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_DB_KEY) || "[]");
  } catch (_) {
    return [];
  }
}

function saveUsersDb(list) {
  localStorage.setItem(AUTH_DB_KEY, JSON.stringify(list));
}

function showActiveSession(sessionObj) {
  sessionBanner.classList.remove("hidden");
  sessionBanner.innerHTML = `
    <div><strong>लॉगिन सक्रिय:</strong> ${sessionObj.fullName}</div>
    <div><strong>यूनिक ID:</strong> ${sessionObj.handle}</div>
    <div><strong>मोबाइल:</strong> ${sessionObj.mobile || "Google Account"}</div>
    <button id="logoutSessionBtn" class="secondary-saffron-btn" style="margin-top:8px;" type="button">लॉगआउट</button>
  `;
  document.getElementById("logoutSessionBtn")?.addEventListener("click", () => {
    localStorage.removeItem(ACTIVE_USER_KEY);
    sessionBanner.classList.add("hidden");
    sessionBanner.innerHTML = "";
    isOtpVerified = false;
    generatedOtp = "";
    otpBox.classList.add("hidden");
    otpCodeInput.value = "";
    setFeedback("आप लॉगआउट हो गए हैं।");
  });
}

mobileInput?.addEventListener("input", () => {
  mobileInput.value = mobileInput.value.replace(/\D/g, "").slice(0, 10);
  isOtpVerified = false;
});

otpCodeInput?.addEventListener("input", () => {
  otpCodeInput.value = otpCodeInput.value.replace(/\D/g, "").slice(0, 6);
});

uniqueIdInput?.addEventListener("blur", () => {
  const formatted = normalizeHandle(uniqueIdInput.value);
  if (formatted) uniqueIdInput.value = formatted;
});

sendOtpBtn?.addEventListener("click", () => {
  const phone = (mobileInput?.value || "").trim();
  if (phone.length !== 10) {
    setFeedback("कृपया 10 अंकों का सही मोबाइल नंबर डालें।", "error");
    mobileInput?.focus();
    return;
  }
  generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
  isOtpVerified = false;
  otpBox?.classList.remove("hidden");
  otpCodeInput?.focus();
  setFeedback(`OTP भेजा गया (डेमो कोड: ${generatedOtp}) — सत्यापित करें।`, "success");
});

verifyOtpBtn?.addEventListener("click", () => {
  const entered = (otpCodeInput?.value || "").trim();
  if (!generatedOtp) {
    setFeedback("पहले 'मोबाइल पर OTP भेजें' दबाएं।", "error");
    return;
  }
  if (entered !== generatedOtp) {
    setFeedback("OTP मेल नहीं खा रहा है। सही कोड डालें।", "error");
    return;
  }
  isOtpVerified = true;
  setFeedback("मोबाइल OTP सफलतापूर्वक सत्यापित हो गया।", "success");
});

loginForm?.addEventListener("submit", (e) => {
  e.preventDefault();

  const fullName = (fullNameInput?.value || "").trim();
  const handle = normalizeHandle(uniqueIdInput?.value || "");
  const mobile = (mobileInput?.value || "").trim();
  const password = (passwordInput?.value || "").trim();

  if (!fullName) {
    setFeedback("कृपया अपना फुल नेम लिखें।", "error");
    fullNameInput?.focus();
    return;
  }
  if (!handle || handle.length < 3) {
    setFeedback("कृपया एक यूनिक यूज़र ID बनाएं (जैसे @akash_750)।", "error");
    uniqueIdInput?.focus();
    return;
  }
  if (mobile.length !== 10) {
    setFeedback("कृपया 10 अंकों का मोबाइल नंबर डालें।", "error");
    mobileInput?.focus();
    return;
  }
  if (!isOtpVerified) {
    setFeedback("आगे बढ़ने से पहले मोबाइल नंबर का OTP सत्यापित करें।", "error");
    return;
  }
  if (password.length < 6) {
    setFeedback("कृपया कम से कम 6 अक्षरों का पासवर्ड डालें।", "error");
    passwordInput?.focus();
    return;
  }

  const users = getUsersDb();
  const existing = users.find((u) => u.handle === handle);

  if (existing && existing.mobile !== mobile) {
    setFeedback(`यह यूनिक ID (${handle}) पहले से किसी और नंबर पर दर्ज है। दूसरी ID चुनें।`, "error");
    uniqueIdInput?.focus();
    return;
  }

  if (!existing) {
    users.push({ handle, fullName, mobile, password });
    saveUsersDb(users);
  } else if (existing.password && existing.password !== password) {
    setFeedback("इस ID के लिए पासवर्ड सही नहीं है।", "error");
    passwordInput?.focus();
    return;
  }

  const sessionData = {
    fullName,
    handle,
    mobile: `+91${mobile}`,
    provider: "mobile_otp_password"
  };
  localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(sessionData));
  showActiveSession(sessionData);
  setFeedback("लॉगिन सफल हो गया!", "success");
});

googleLoginBtn?.addEventListener("click", () => {
  const fullName = (fullNameInput?.value || "").trim() || "750 Google User";
  const handle = normalizeHandle(uniqueIdInput?.value || "") || "@google_750_user";
  const password = (passwordInput?.value || "").trim();

  if (password && password.length < 6) {
    setFeedback("यदि पासवर्ड भर रहे हैं, तो वह कम से कम 6 अक्षरों का होना चाहिए।", "error");
    passwordInput?.focus();
    return;
  }

  const sessionData = {
    fullName,
    handle,
    mobile: "",
    provider: "google_login"
  };
  localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(sessionData));
  showActiveSession(sessionData);
  setFeedback("Google लॉगिन सफल (डेमो/लोकल मोड — लाइव Google पॉपअप के लिए Firebase Auth कनेक्ट करें)।", "success");
});

const savedSessionRaw = localStorage.getItem(ACTIVE_USER_KEY);
if (savedSessionRaw) {
  try {
    showActiveSession(JSON.parse(savedSessionRaw));
  } catch (_) {}
} 
(() => {
  const FEED_KEY = "p750_home_feed_v1";
  const SESSION_KEY = "p750_active_session_v1";
  const loginBox = document.getElementById("loginScreen");
  const homeBox = document.getElementById("homeAppScreen");
  if (!homeBox) return;

  function makePic(label, bg) {
    const c = document.createElement("canvas");
    c.width = 400;
    c.height = 400;
    const ctx = c.getContext("2d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 400, 400);
    ctx.fillStyle = "#ff6a00";
    ctx.font = "bold 34px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("750", 200, 175);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(label, 200, 220);
    return c.toDataURL("image/jpeg", 0.8);
  }

  let feed = JSON.parse(localStorage.getItem(FEED_KEY) || "null") || {
    stories: [
      { id: "s1", user: "@neha", label: "neha", img: makePic("Story 1", "#18181b") },
      { id: "s2", user: "@aman", label: "aman", img: makePic("Story 2", "#27272a") }
    ],
    posts: [
      { id: "p1", handle: "@neha", img: makePic("सुबह की चाय ☕", "#1f2937"), caption: "सुबह की चाय ☕", likes: 0, liked: false, saved: false, comments: [] }
    ]
  };

  function saveFeed() {
    localStorage.setItem(FEED_KEY, JSON.stringify(feed));
  }

  function showHome() {
    if (loginBox) loginBox.classList.add("hidden");
    homeBox.classList.remove("hidden");
    drawStories();
    drawPosts();
  }

  function drawStories() {
    const el = document.getElementById("homeStoryList");
    if (!el) return;
    el.innerHTML =
      `<button id="addStoryBtn" class="story-bubble-btn" type="button"><span class="story-ring-glow"><span class="story-circle-inner">+</span></span><span class="story-name-txt">स्टोरी</span></button>` +
      feed.stories
        .map((s) => `<button class="story-bubble-btn" type="button"><span class="story-ring-glow"><span class="story-circle-inner"><img src="${s.img}" alt="${s.label}" /></span></span><span class="story-name-txt">${s.label}</span></button>`)
        .join("");

    document.getElementById("addStoryBtn")?.addEventListener("click", () => {
      const inp = document.createElement("input");
      inp.type = "file";
      inp.accept = "image/*";
      inp.onchange = () => {
        const f = inp.files && inp.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          const sess = JSON.parse(localStorage.getItem(SESSION_KEY) || "{}");
          const h = sess.handle || "@user";
          feed.stories.unshift({ id: "s_" + Date.now(), user: h, label: h.replace("@", ""), img: String(r.result) });
          saveFeed();
          drawStories();
        };
        r.readAsDataURL(f);
      };
      inp.click();
    });
  }

  function drawPosts() {
    const el = document.getElementById("instaFeedList");
    if (!el) return;
    el.innerHTML = feed.posts
      .map((p) => {
        const ch = (p.handle || "@U").replace("@", "").charAt(0).toUpperCase();
        return `
          <article class="feed-card">
            <div class="feed-card-top" data-handle="${p.handle}">
              <span class="feed-user-avatar">${ch}</span>
              <span class="feed-user-handle">${p.handle}</span>
            </div>
            <div class="feed-photo-box"><img src="${p.img}" alt="Post" /></div>
            <div class="feed-action-bar">
              <div class="feed-action-left">
                <button class="feed-icon-btn like-b" data-id="${p.id}" type="button">${p.liked ? "🧡" : "🤍"} लाइक</button>
                <button class="feed-icon-btn com-b" data-id="${p.id}" type="button">💬 कमेंट</button>
                <button class="feed-icon-btn shr-b" data-id="${p.id}" type="button">✈️ शेयर</button>
              </div>
              <button class="feed-icon-btn sav-b" data-id="${p.id}" type="button">${p.saved ? "🔖 सेव्ड" : "📑 सेव"}</button>
            </div>
            <div class="feed-likes-line">${p.likes} लाइक</div>
            <div class="feed-caption-line"><strong>${p.handle}</strong> ${p.caption || ""}</div>
            <div class="feed-comments-box">
              ${(p.comments || []).map((c) => `<div class="comment-item">${c}</div>`).join("")}
              <div class="comment-form-row">
                <input class="comment-input" id="c_${p.id}" type="text" placeholder="कमेंट लिखें..." />
                <button class="comment-send-btn send-c" data-id="${p.id}" type="button">भेजें</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    el.querySelectorAll(".like-b").forEach((b) => b.addEventListener("click", () => {
      const p = feed.posts.find((x) => x.id === b.dataset.id);
      if (!p) return;
      p.liked = !p.liked;
      p.likes = p.liked ? p.likes + 1 : Math.max(0, p.likes - 1);
      saveFeed();
      drawPosts();
    }));

    el.querySelectorAll(".com-b").forEach((b) => b.addEventListener("click", () => {
      document.getElementById("c_" + b.dataset.id)?.focus();
    }));

    el.querySelectorAll(".send-c").forEach((b) => b.addEventListener("click", () => {
      const p = feed.posts.find((x) => x.id === b.dataset.id);
      const inp = document.getElementById("c_" + b.dataset.id);
      const v = (inp?.value || "").trim();
      if (!p || !v) return;
      p.comments.push(v);
      saveFeed();
      drawPosts();
    }));

    el.querySelectorAll(".shr-b").forEach((b) => b.addEventListener("click", async () => {
      if (navigator.share) {
        try { await navigator.share({ title: "750", url: window.location.href }); return; } catch (_) {}
      }
      alert("पोस्ट शेयर लिंक तैयार है!");
    }));

    el.querySelectorAll(".sav-b").forEach((b) => b.addEventListener("click", () => {
      const p = feed.posts.find((x) => x.id === b.dataset.id);
      if (!p) return;
      p.saved = !p.saved;
      saveFeed();
      drawPosts();
    }));
  }

  let pendingPhoto = "";
  document.getElementById("navPlusBtn")?.addEventListener("click", () => {
    document.getElementById("quickUploadPanel")?.classList.toggle("hidden");
  });
  document.getElementById("feedPhotoInput")?.addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => { pendingPhoto = String(r.result); };
    r.readAsDataURL(f);
  });
  document.getElementById("publishFeedPhotoBtn")?.addEventListener("click", () => {
    if (!pendingPhoto) return alert("पहले फ़ोटो चुनें।");
    const sess = JSON.parse(localStorage.getItem(SESSION_KEY) || "{}");
    const cap = (document.getElementById("feedCaptionInput")?.value || "").trim();
    feed.posts.unshift({ id: "p_" + Date.now(), handle: sess.handle || "@user", img: pendingPhoto, caption: cap, likes: 0, liked: false, saved: false, comments: [] });
    saveFeed();
    pendingPhoto = "";
    document.getElementById("feedPhotoInput").value = "";
    document.getElementById("feedCaptionInput").value = "";
    document.getElementById("quickUploadPanel")?.classList.add("hidden");
    drawPosts();
  });

  document.getElementById("homeCornerMsgBtn")?.addEventListener("click", () => {
    sessionStorage.setItem("p750_msg_clicked", "1");
  });

  document.querySelectorAll(".glow-nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".glow-nav-btn").forEach((x) => x.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  const watcher = setInterval(() => {
    if (localStorage.getItem(SESSION_KEY)) {
      clearInterval(watcher);
      showHome();
    }
  }, 300);

  if (localStorage.getItem(SESSION_KEY)) showHome();
})();
localStorage.setItem("p750_active_session_v1", JSON.stringify({ fullName: "Test User", handle: "@test_750" }));
location.reload();
