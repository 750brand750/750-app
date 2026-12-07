const SESSION_KEY = "p750_active_session_v1";
const FEED_STATE_KEY = "p750_home_feed_v1";

const loginScreen = document.getElementById("loginScreen");
const homeAppScreen = document.getElementById("homeAppScreen");
const loginForm = document.getElementById("loginForm");
const fullNameInput = document.getElementById("fullNameInput");
const mobileInput = document.getElementById("mobileInput");
const sendOtpBtn = document.getElementById("sendOtpBtn");
const otpBox = document.getElementById("otpBox");
const otpCodeInput = document.getElementById("otpCodeInput");
const verifyOtpBtn = document.getElementById("verifyOtpBtn");
const otpHintText = document.getElementById("otpHintText");
const passwordInput = document.getElementById("passwordInput");
const googleLoginBtn = document.getElementById("googleLoginBtn");
const authFeedback = document.getElementById("authFeedback");

let generatedOtp = "";
let isOtpVerified = false;

function setFeedback(msg, kind = "") {
  if (!authFeedback) return;
  authFeedback.className = kind ? `feedback-text ${kind}` : "feedback-text";
  authFeedback.textContent = msg;
}

function makeSampleImage(title, bg) {
  const c = document.createElement("canvas");
  c.width = 420;
  c.height = 420;
  const ctx = c.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 420, 420);
  ctx.fillStyle = "#ff6a00";
  ctx.font = "bold 36px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("750", 210, 175);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText(title, 210, 225);
  return c.toDataURL("image/jpeg", 0.82);
}

function getDefaultFeed() {
  return {
    stories: [
      { id: "st1", user: "neha", label: "neha", img: makeSampleImage("Story 1", "#18181b") },
      { id: "st2", user: "aman", label: "aman", img: makeSampleImage("Story 2", "#27272a") }
    ],
    posts: [
      {
        id: "post_1",
        handle: "neha",
        img: makeSampleImage("सुबह की चाय ☕", "#1f2937"),
        caption: "सुबह की चाय ☕",
        likes: 0,
        liked: false,
        saved: false,
        comments: []
      }
    ]
  };
}

function loadFeed() {
  try {
    const raw = localStorage.getItem(FEED_STATE_KEY);
    if (!raw) {
      const init = getDefaultFeed();
      localStorage.setItem(FEED_STATE_KEY, JSON.stringify(init));
      return init;
    }
    return JSON.parse(raw);
  } catch (_) {
    return getDefaultFeed();
  }
}

let feedData = loadFeed();

function saveFeed() {
  localStorage.setItem(FEED_STATE_KEY, JSON.stringify(feedData));
}

function enterHomePage(sessionObj) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
  loginScreen?.classList.add("hidden");
  homeAppScreen?.classList.remove("hidden");
  renderStoriesBar();
  renderFeedCards();
}

function renderStoriesBar() {
  const listEl = document.getElementById("homeStoryList");
  if (!listEl) return;

  let html = `
    <button id="addStoryQuickBtn" class="story-bubble-btn" type="button">
      <span class="story-ring-glow"><span class="story-circle-inner">+</span></span>
      <span class="story-name-txt">स्टोरी</span>
    </button>
  `;

  feedData.stories.forEach((st) => {
    html += `
      <button class="story-bubble-btn view-story-item" data-id="${st.id}" type="button">
        <span class="story-ring-glow"><span class="story-circle-inner"><img src="${st.img}" alt="${st.label}" /></span></span>
        <span class="story-name-txt">${st.label}</span>
      </button>
    `;
  });

  listEl.innerHTML = html;

  document.getElementById("addStoryQuickBtn")?.addEventListener("click", () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = () => {
      const file = input.files && input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const sess = JSON.parse(localStorage.getItem(SESSION_KEY) || "{}");
        const uname = sess.fullName || "750 User";
        feedData.stories.unshift({
          id: "st_" + Date.now(),
          user: uname,
          label: uname,
          img: String(reader.result)
        });
        saveFeed();
        renderStoriesBar();
      };
      reader.readAsDataURL(file);
    };
    input.click();
  });

  listEl.querySelectorAll(".view-story-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const st = feedData.stories.find((x) => x.id === btn.dataset.id);
      if (st) alert(`${st.label} की स्टोरी`);
    });
  });
}

function renderFeedCards() {
  const feedEl = document.getElementById("instaFeedList");
  if (!feedEl) return;

  feedEl.innerHTML = feedData.posts
    .map((p) => {
      const avatarChar = (p.handle || "7").charAt(0).toUpperCase();
      const commentsHtml = (p.comments || [])
        .map((c) => `<div class="comment-item">${c}</div>`)
        .join("");

      return `
        <article class="feed-card" data-post-id="${p.id}">
          <div class="feed-card-top open-user-profile-hook" data-user="${p.handle}">
            <span class="feed-user-avatar">${avatarChar}</span>
            <span class="feed-user-handle">${p.handle}</span>
          </div>

          <div class="feed-photo-box">
            <img src="${p.img}" alt="Feed Photo" />
          </div>

          <div class="feed-action-bar">
            <div class="feed-action-left">
              <button class="feed-icon-btn like-toggle-btn" data-id="${p.id}" type="button">
                <span>${p.liked ? "🧡" : "🤍"}</span>
                <span>लाइक</span>
              </button>
              <button class="feed-icon-btn focus-comment-btn" data-id="${p.id}" type="button">
                <span>💬</span>
                <span>कमेंट</span>
              </button>
              <button class="feed-icon-btn share-post-btn" data-id="${p.id}" type="button">
                <span>✈️</span>
                <span>शेयर</span>
              </button>
            </div>
            <button class="feed-icon-btn save-post-btn" data-id="${p.id}" type="button">
              <span>${p.saved ? "🔖" : "📑"}</span>
              <span>${p.saved ? "सेव्ड" : "सेव"}</span>
            </button>
          </div>

          <div class="feed-likes-line">${p.likes} लाइक</div>
          <div class="feed-caption-line"><strong>${p.handle}</strong> ${p.caption || ""}</div>

          <div class="feed-comments-box">
            ${commentsHtml}
            <div class="comment-form-row">
              <input class="comment-input" id="commentInput_${p.id}" type="text" placeholder="कमेंट लिखें..." />
              <button class="comment-send-btn add-comment-btn" data-id="${p.id}" type="button">भेजें</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  feedEl.querySelectorAll(".open-user-profile-hook").forEach((el) => {
    el.addEventListener("click", () => {
      sessionStorage.setItem("p750_selected_profile", el.dataset.user || "");
      setActiveBottomNav("navProfileBtn");
    });
  });

  feedEl.querySelectorAll(".like-toggle-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const post = feedData.posts.find((x) => x.id === btn.dataset.id);
      if (!post) return;
      post.liked = !post.liked;
      post.likes = post.liked ? post.likes + 1 : Math.max(0, post.likes - 1);
      saveFeed();
      renderFeedCards();
    });
  });

  feedEl.querySelectorAll(".focus-comment-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(`commentInput_${btn.dataset.id}`)?.focus();
    });
  });

  feedEl.querySelectorAll(".add-comment-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const post = feedData.posts.find((x) => x.id === btn.dataset.id);
      const input = document.getElementById(`commentInput_${btn.dataset.id}`);
      const val = (input?.value || "").trim();
      if (!post || !val) return;
      post.comments = post.comments || [];
      post.comments.push(val);
      saveFeed();
      renderFeedCards();
    });
  });

  feedEl.querySelectorAll(".share-post-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const post = feedData.posts.find((x) => x.id === btn.dataset.id);
      if (!post) return;
      if (navigator.share) {
        try {
          await navigator.share({
            title: "750",
            text: `${post.handle} — ${post.caption || "750 फ़ोटो"}`,
            url: window.location.href
          });
          return;
        } catch (_) {}
      }
      if (navigator.clipboard) {
        try {
          await navigator.clipboard.writeText(window.location.href);
        } catch (_) {}
      }
      alert("पोस्ट शेयर लिंक तैयार है!");
    });
  });

  feedEl.querySelectorAll(".save-post-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const post = feedData.posts.find((x) => x.id === btn.dataset.id);
      if (!post) return;
      post.saved = !post.saved;
      saveFeed();
      renderFeedCards();
    });
  });
}

document.getElementById("homeCornerMsgBtn")?.addEventListener("click", () => {
  sessionStorage.setItem("p750_msg_icon_clicked", "true");
});

function setActiveBottomNav(activeId) {
  document.querySelectorAll(".glow-nav-btn").forEach((b) => {
    b.classList.toggle("active", b.id === activeId);
  });
}

document.getElementById("navHomeBtn")?.addEventListener("click", () => {
  setActiveBottomNav("navHomeBtn");
  document.getElementById("quickUploadPanel")?.classList.add("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

document.getElementById("navSearchBtn")?.addEventListener("click", () => {
  setActiveBottomNav("navSearchBtn");
});

let pendingFeedPhoto = "";
document.getElementById("navPlusBtn")?.addEventListener("click", () => {
  setActiveBottomNav("navPlusBtn");
  document.getElementById("quickUploadPanel")?.classList.toggle("hidden");
});

document.getElementById("feedPhotoInput")?.addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    pendingFeedPhoto = String(reader.result);
  };
  reader.readAsDataURL(file);
});

document.getElementById("publishFeedPhotoBtn")?.addEventListener("click", () => {
  if (!pendingFeedPhoto) {
    alert("कृपया पहले एक फ़ोटो चुनें।");
    return;
  }
  const sess = JSON.parse(localStorage.getItem(SESSION_KEY) || "{}");
  const cap = (document.getElementById("feedCaptionInput")?.value || "").trim();
  feedData.posts.unshift({
    id: "post_" + Date.now(),
    handle: sess.fullName || "750 User",
    img: pendingFeedPhoto,
    caption: cap,
    likes: 0,
    liked: false,
    saved: false,
    comments: []
  });
  saveFeed();
  pendingFeedPhoto = "";
  document.getElementById("feedPhotoInput").value = "";
  document.getElementById("feedCaptionInput").value = "";
  document.getElementById("quickUploadPanel")?.classList.add("hidden");
  setActiveBottomNav("navHomeBtn");
  renderFeedCards();
});

document.getElementById("navGamesBtn")?.addEventListener("click", () => {
  setActiveBottomNav("navGamesBtn");
});

document.getElementById("navProfileBtn")?.addEventListener("click", () => {
  setActiveBottomNav("navProfileBtn");
});

mobileInput?.addEventListener("input", () => {
  mobileInput.value = mobileInput.value.replace(/\D/g, "").slice(0, 10);
  isOtpVerified = false;
});

otpCodeInput?.addEventListener("input", () => {
  otpCodeInput.value = otpCodeInput.value.replace(/\D/g, "").slice(0, 6);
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
  if (otpHintText) otpHintText.textContent = `आपका OTP कोड: ${generatedOtp}`;
  otpCodeInput.value = generatedOtp;
  otpCodeInput?.focus();
  setFeedback("OTP तैयार है। 'OTP जांचें' दबाकर आगे बढ़ें।", "success");
});

verifyOtpBtn?.addEventListener("click", () => {
  const entered = (otpCodeInput?.value || "").trim();
  if (!generatedOtp) {
    setFeedback("पहले 'OTP भेजें' दबाएं।", "error");
    return;
  }
  if (entered !== generatedOtp) {
    setFeedback("OTP सही नहीं है।", "error");
    return;
  }
  isOtpVerified = true;
  setFeedback("OTP सत्यापित हो गया। अब लॉगिन करें।", "success");
});

loginForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const fullName = (fullNameInput?.value || "").trim();
  const mobile = (mobileInput?.value || "").trim();
  const password = (passwordInput?.value || "").trim();

  if (!fullName) {
    setFeedback("कृपया अपना फुल नेम लिखें।", "error");
    fullNameInput?.focus();
    return;
  }
  if (mobile.length !== 10) {
    setFeedback("कृपया 10 अंकों का मोबाइल नंबर डालें।", "error");
    mobileInput?.focus();
    return;
  }
  if (!isOtpVerified) {
    setFeedback("कृपया पहले OTP भेजें और 'OTP जांचें' दबाएं।", "error");
    return;
  }
  if (password.length < 6) {
    setFeedback("कृपया कम से कम 6 अक्षरों का पासवर्ड डालें।", "error");
    passwordInput?.focus();
    return;
  }

  enterHomePage({
    fullName,
    mobile: `+91${mobile}`,
    provider: "mobile_otp_password"
  });
});

googleLoginBtn?.addEventListener("click", () => {
  const fullName = (fullNameInput?.value || "").trim() || "750 Google User";
  const password = (passwordInput?.value || "").trim();
  if (password && password.length < 6) {
    setFeedback("पासवर्ड कम से कम 6 अक्षरों का रखें।", "error");
    return;
  }
  enterHomePage({
    fullName,
    mobile: "",
    provider: "google_login"
  });
});

const savedSession = localStorage.getItem(SESSION_KEY);
if (savedSession) {
  try {
    const parsed = JSON.parse(savedSession);
    if (parsed && parsed.fullName) {
      enterHomePage(parsed);
    }
  } catch (_) {}
}
