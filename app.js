const SESSION_KEY = "p750_active_session_v1";

const loginScreen = document.getElementById("loginScreen");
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

function handleLoginSuccess(sessionObj) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
  setFeedback(`लॉगिन सफल: ${sessionObj.fullName}`, "success");

  // अगले स्टेप में जब homeAppScreen जुड़ेगा, यह अपने आप उसे खोल देगा
  const homeScreen = document.getElementById("homeAppScreen");
  if (homeScreen) {
    loginScreen?.classList.add("hidden");
    homeScreen.classList.remove("hidden");
  }
}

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

  handleLoginSuccess({
    fullName,
    mobile: `+91${mobile}`,
    provider: "mobile_otp_password"
  });
});

googleLoginBtn?.addEventListener("click", () => {
  const fullName = (fullNameInput?.value || "").trim() || "750 Google User";
  handleLoginSuccess({
    fullName,
    mobile: "",
    provider: "google_login"
  });
});
(() => {
  const HOME_FEED_KEY = "p750_home_feed_v2";
  const loginBox = document.getElementById("loginScreen");
  const homeBox = document.getElementById("homeAppScreen");
  if (!homeBox) return;

  function makeCardImg(topText, bottomText, bgColor) {
    const c = document.createElement("canvas");
    c.width = 480;
    c.height = 480;
    const ctx = c.getContext("2d");
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 480, 480);

    if (topText) {
      ctx.fillStyle = "#ff6a00";
      ctx.font = "bold 40px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(topText, 240, 205);
    }

    if (bottomText) {
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 28px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(bottomText, 240, 265);
    }

    return c.toDataURL("image/jpeg", 0.85);
  }

  function defaultHomeData() {
    return {
      stories: [
        { id: "st_aman", label: "aman", img: makeCardImg("750", "Day 1", "#141414") }
      ],
      posts: [
        {
          id: "post_neha_1",
          handle: "neha",
          img: makeCardImg("750", "सुबह की चाय ☕", "#24303f"),
          caption: "सुबह की चाय ☕",
          likes: 1,
          liked: false,
          saved: false,
          comments: []
        }
      ]
    };
  }

  let state = defaultHomeData();
  try {
    const savedRaw = localStorage.getItem(HOME_FEED_KEY);
    if (savedRaw) {
      const parsed = JSON.parse(savedRaw);
      if (parsed && Array.isArray(parsed.posts) && parsed.posts.length) {
        state = parsed;
      }
    }
  } catch (_) {}

  function persistState() {
    try {
      localStorage.setItem(HOME_FEED_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function renderStories() {
    const storyEl = document.getElementById("homeStoryList");
    if (!storyEl) return;

    storyEl.innerHTML = (state.stories || [])
      .map(
        (s) => `
        <button class="story-bubble-btn" type="button" aria-label="${s.label}">
          <span class="story-ring-glow">
            <span class="story-circle-inner">
              <img src="${s.img}" alt="${s.label}" />
            </span>
          </span>
          <span class="story-name-txt">${s.label}</span>
        </button>
      `
      )
      .join("");
  }

  function renderPosts() {
    const feedEl = document.getElementById("instaFeedList");
    if (!feedEl) return;

    feedEl.innerHTML = (state.posts || [])
      .map((p) => {
        const avatarLetter = (p.handle || "N").charAt(0).toUpperCase();
        const commentsHtml = (p.comments || [])
          .map((c) => `<div class="comment-item">${c}</div>`)
          .join("");

        return `
          <article class="feed-card" data-id="${p.id}">
            <div class="feed-card-top">
              <span class="feed-user-avatar">${avatarLetter}</span>
              <span class="feed-user-handle">${p.handle}</span>
            </div>

            <div class="feed-photo-box">
              <img src="${p.img}" alt="Post Photo" />
            </div>

            <div class="feed-action-bar">
              <div class="feed-action-left">
                <button class="feed-icon-btn btn-like" data-id="${p.id}" type="button">
                  <span>${p.liked ? "🧡" : "🤍"}</span>
                  <span>लाइक</span>
                </button>
                <button class="feed-icon-btn btn-comment" data-id="${p.id}" type="button">
                  <span>💬</span>
                  <span>कमेंट</span>
                </button>
                <button class="feed-icon-btn btn-share" data-id="${p.id}" type="button">
                  <span>✈️</span>
                  <span>शेयर</span>
                </button>
              </div>

              <button class="feed-icon-btn btn-save" data-id="${p.id}" type="button">
                <span>${p.saved ? "🔖" : "📑"}</span>
                <span>${p.saved ? "सेव" : "सेव"}</span>
              </button>
            </div>

            <div class="feed-likes-line">${p.likes} लाइक</div>
            <div class="feed-caption-line"><strong>${p.handle}</strong> ${p.caption || ""}</div>

            <div class="feed-comments-box">
              ${commentsHtml}
              <div class="comment-form-row">
                <input class="comment-input" id="c_inp_${p.id}" type="text" placeholder="कमेंट लिखें..." />
                <button class="comment-send-btn btn-send-comment" data-id="${p.id}" type="button">भेजें</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    feedEl.querySelectorAll(".btn-like").forEach((btn) => {
      btn.addEventListener("click", () => {
        const post = state.posts.find((x) => x.id === btn.dataset.id);
        if (!post) return;
        post.liked = !post.liked;
        post.likes = post.liked ? post.likes + 1 : Math.max(0, post.likes - 1);
        persistState();
        renderPosts();
      });
    });

    feedEl.querySelectorAll(".btn-comment").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById(`c_inp_${btn.dataset.id}`)?.focus();
      });
    });

    feedEl.querySelectorAll(".btn-send-comment").forEach((btn) => {
      btn.addEventListener("click", () => {
        const post = state.posts.find((x) => x.id === btn.dataset.id);
        const inp = document.getElementById(`c_inp_${btn.dataset.id}`);
        const text = (inp?.value || "").trim();
        if (!post || !text) return;
        post.comments = post.comments || [];
        post.comments.push(text);
        persistState();
        renderPosts();
      });
    });

    feedEl.querySelectorAll(".btn-share").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (navigator.share) {
          try {
            await navigator.share({
              title: "750",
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
      });
    });

    feedEl.querySelectorAll(".btn-save").forEach((btn) => {
      btn.addEventListener("click", () => {
        const post = state.posts.find((x) => x.id === btn.dataset.id);
        if (!post) return;
        post.saved = !post.saved;
        persistState();
        renderPosts();
      });
    });
  }

  function openHomeView() {
    if (loginBox) loginBox.classList.add("hidden");
    homeBox.classList.remove("hidden");
    renderStories();
    renderPosts();
  }

  document.querySelectorAll(".glow-nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".glow-nav-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  if (typeof SESSION_KEY !== "undefined") {
    const checkSession = setInterval(() => {
      if (localStorage.getItem(SESSION_KEY)) {
        clearInterval(checkSession);
        openHomeView();
      }
    }, 200);

    if (localStorage.getItem(SESSION_KEY)) {
      openHomeView();
    }
  }
})();

