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
(() => {
  const MSG_STATE_KEY = "p750_messages_state_v1";
  const SHARE_BRIDGE_KEY = "p750_shared_photo_for_chat";

  const homeScreenEl = document.getElementById("homeAppScreen");
  const msgScreenEl = document.getElementById("messageAppScreen");
  const openMsgBtn = document.getElementById("homeCornerMsgBtn");
  const backHomeBtn = document.getElementById("msgBackHomeBtn");
  const brandHomeBtn = document.getElementById("msgBrandHomeBtn");
  const searchInput = document.getElementById("msgSearchInput");
  const searchBanner = document.getElementById("msgSearchResultBanner");
  const chatListView = document.getElementById("msgChatListView");
  const chatRoomView = document.getElementById("msgChatRoomView");
  const chatRoomBackBtn = document.getElementById("chatRoomBackBtn");
  const chatPeerNameEl = document.getElementById("chatPeerName");
  const chatPeerStatusEl = document.getElementById("chatPeerStatus");
  const chatBlockToggleBtn = document.getElementById("chatBlockToggleBtn");
  const chatMessagesBox = document.getElementById("chatMessagesBox");
  const chatSendForm = document.getElementById("chatSendForm");
  const chatMessageInput = document.getElementById("chatMessageInput");

  if (!msgScreenEl) return;

  function defaultMsgState() {
    return {
      contacts: [
        {
          id: "u_neha",
          name: "neha",
          inContacts: true,
          following: true,
          online: true,
          lastSeen: "अभी ऑनलाइन",
          storyText: "☕ सुबह की स्टोरी",
          blocked: false,
          messages: [
            {
              from: "them",
              text: "नमस्ते! https://www.instagram.com चेक करो",
              time: "09:10 AM"
            }
          ]
        },
        {
          id: "u_aman",
          name: "aman",
          inContacts: true,
          following: false,
          online: false,
          lastSeen: "आज 08:45 AM पर आए थे",
          storyText: "750 डे 1 अपडेट",
          blocked: false,
          messages: [
            {
              from: "them",
              text: "भाई आज क्या अपडेट है?",
              time: "08:45 AM"
            }
          ]
        },
        {
          id: "u_rahul",
          name: "rahul",
          inContacts: false,
          following: false,
          online: false,
          lastSeen: "कल 07:20 PM पर आए थे",
          storyText: "नई फ़ोटो लाइव",
          blocked: false,
          messages: []
        }
      ],
      activePeerId: null
    };
  }

  let msgState = defaultMsgState();
  try {
    const raw = localStorage.getItem(MSG_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.contacts)) {
        msgState = parsed;
      }
    }
  } catch (_) {}

  function saveMsgState() {
    try {
      localStorage.setItem(MSG_STATE_KEY, JSON.stringify(msgState));
    } catch (_) {}
  }

  function formatNowTime() {
    return new Date().toLocaleTimeString("hi-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function linkifyText(rawText) {
    const safe = escapeHtml(rawText);
    return safe.replace(
      /(https?:\/\/[^\s]+)/g,
      (url) => `<a class="msg-external-link" href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`
    );
  }

  function openMessageScreen() {
    if (homeScreenEl) homeScreenEl.classList.add("hidden");
    msgScreenEl.classList.remove("hidden");
    renderMsgStories();
    renderChatList(searchInput ? searchInput.value : "");
    consumePendingSharedPhoto();
  }

  function closeMessageScreen() {
    msgScreenEl.classList.add("hidden");
    if (homeScreenEl) homeScreenEl.classList.remove("hidden");
  }

  function renderMsgStories() {
    const storyContainer = document.getElementById("msgFollowingStories");
    if (!storyContainer) return;

    const storyUsers = msgState.contacts.filter((c) => c.following || c.inContacts);
    storyContainer.innerHTML = storyUsers
      .map(
        (u) => `
        <button class="msg-story-item" data-id="${u.id}" type="button">
          <span class="msg-story-ring">
            <span class="msg-story-inner">${u.name.charAt(0).toUpperCase()}</span>
          </span>
          <span class="msg-story-label">${escapeHtml(u.name)}</span>
        </button>
      `
      )
      .join("");

    storyContainer.querySelectorAll(".msg-story-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const person = msgState.contacts.find((x) => x.id === btn.dataset.id);
        if (!person) return;
        openChatRoom(person.id);
        person.messages.push({
          from: "system",
          text: `${person.name} की स्टोरी देखी गई: "${person.storyText}"`,
          time: formatNowTime()
        });
        saveMsgState();
        renderChatRoom();
      });
    });
  }

  function renderChatList(query = "") {
    if (!chatListView) return;
    const q = query.trim().toLowerCase();

    const filtered = msgState.contacts.filter((c) =>
      c.name.toLowerCase().includes(q)
    );

    if (searchBanner) {
      if (!q) {
        searchBanner.classList.add("hidden");
      } else {
        searchBanner.classList.remove("hidden");
        if (!filtered.length) {
          searchBanner.textContent = `"${query}" नहीं मिला — यह अभी आपके कनेक्शन में नहीं है।`;
        } else {
          const first = filtered[0];
          searchBanner.textContent = first.inContacts
            ? `${first.name} आपके कनेक्शन में है।`
            : `${first.name} अभी आपके कनेक्शन में नहीं है (चैट/फ़ॉलो कर सकते हैं)।`;
        }
      }
    }

    chatListView.innerHTML = filtered
      .map((c) => {
        const lastMsgObj = c.messages[c.messages.length - 1];
        const lastText = lastMsgObj
          ? lastMsgObj.sharedPhoto
            ? `फ़ोटो शेयर की गई (${lastMsgObj.sharedPhoto.uploader || ""})`
            : lastMsgObj.text
          : "अभी कोई मैसेज नहीं";

        const connTag = c.inContacts ? "कनेक्शन में है" : "कनेक्शन में नहीं";
        const statusTag = c.online ? "Online" : c.lastSeen;

        return `
          <div class="chat-row-card" data-id="${c.id}">
            <div class="chat-row-main open-room-trigger" data-id="${c.id}">
              <div class="chat-avatar">${c.name.charAt(0).toUpperCase()}</div>
              <div class="chat-row-meta">
                <div class="chat-row-name">${escapeHtml(c.name)}</div>
                <div class="chat-row-sub">${connTag} • ${escapeHtml(statusTag)}</div>
                <div class="chat-row-last">${escapeHtml(lastText)}</div>
              </div>
            </div>
            <button
              class="follow-action-btn ${c.following ? "following" : ""}"
              data-id="${c.id}"
              type="button"
            >
              ${c.following ? "Following" : "Follow"}
            </button>
          </div>
        `;
      })
      .join("");

    chatListView.querySelectorAll(".open-room-trigger").forEach((el) => {
      el.addEventListener("click", () => {
        openChatRoom(el.dataset.id);
      });
    });

    chatListView.querySelectorAll(".follow-action-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const person = msgState.contacts.find((x) => x.id === btn.dataset.id);
        if (!person) return;
        person.following = !person.following;
        const actionMsg = person.following
          ? `आपने ${person.name} को फ़ॉलो किया।`
          : `आपने ${person.name} को अनफ़ॉलो किया।`;
        person.messages.push({
          from: "system",
          text: actionMsg,
          time: formatNowTime()
        });
        saveMsgState();
        renderMsgStories();
        renderChatList(searchInput ? searchInput.value : "");
        if (msgState.activePeerId === person.id) {
          renderChatRoom();
        }
      });
    });
  }

  function openChatRoom(peerId) {
    msgState.activePeerId = peerId;
    saveMsgState();
    chatListView?.classList.add("hidden");
    chatRoomView?.classList.remove("hidden");
    renderChatRoom();
  }

  function renderChatRoom() {
    const person = msgState.contacts.find((x) => x.id === msgState.activePeerId);
    if (!person || !chatMessagesBox) return;

    if (chatPeerNameEl) chatPeerNameEl.textContent = person.name;
    if (chatPeerStatusEl) {
      chatPeerStatusEl.textContent = person.online ? "Online" : person.lastSeen;
    }
    if (chatBlockToggleBtn) {
      chatBlockToggleBtn.textContent = person.blocked ? "अनब्लॉक" : "ब्लॉक";
    }

    if (!person.messages.length) {
      chatMessagesBox.innerHTML = `<div class="msg-bubble system">बातचीत शुरू करें या लिंक भेजें।</div>`;
      return;
    }

    chatMessagesBox.innerHTML = person.messages
      .map((m) => {
        const bubbleClass =
          m.from === "me" ? "msg-bubble me" : m.from === "system" ? "msg-bubble system" : "msg-bubble them";

        let sharedHtml = "";
        if (m.sharedPhoto) {
          sharedHtml = `
            <div class="shared-photo-card">
              <img src="${m.sharedPhoto.img}" alt="Shared Photo" />
              <div class="shared-photo-meta">अपलोडर: ${escapeHtml(m.sharedPhoto.uploader || "अज्ञात")}</div>
              <div>${escapeHtml(m.sharedPhoto.caption || "")}</div>
            </div>
          `;
        }

        return `
          <div class="${bubbleClass}">
            ${m.text ? `<div>${linkifyText(m.text)}</div>` : ""}
            ${sharedHtml}
          </div>
        `;
      })
      .join("");

    chatMessagesBox.scrollTop = chatMessagesBox.scrollHeight;
  }

  function consumePendingSharedPhoto() {
    try {
      const rawShare = localStorage.getItem(SHARE_BRIDGE_KEY);
      if (!rawShare) return;
      const sharedObj = JSON.parse(rawShare);
      localStorage.removeItem(SHARE_BRIDGE_KEY);
      if (!sharedObj || !sharedObj.img) return;

      const target = msgState.contacts[0];
      if (!target) return;
      target.messages.push({
        from: "me",
        text: "फ़ोटो शेयर की गई",
        sharedPhoto: sharedObj,
        time: formatNowTime()
      });
      saveMsgState();
      openChatRoom(target.id);
    } catch (_) {}
  }

  openMsgBtn?.addEventListener("click", openMessageScreen);
  backHomeBtn?.addEventListener("click", closeMessageScreen);
  brandHomeBtn?.addEventListener("click", closeMessageScreen);

  searchInput?.addEventListener("input", () => {
    renderChatList(searchInput.value);
  });

  chatRoomBackBtn?.addEventListener("click", () => {
    msgState.activePeerId = null;
    saveMsgState();
    chatRoomView?.classList.add("hidden");
    chatListView?.classList.remove("hidden");
    renderChatList(searchInput ? searchInput.value : "");
  });

  chatBlockToggleBtn?.addEventListener("click", () => {
    const person = msgState.contacts.find((x) => x.id === msgState.activePeerId);
    if (!person) return;
    person.blocked = !person.blocked;
    person.messages.push({
      from: "system",
      text: person.blocked ? `${person.name} को ब्लॉक किया गया।` : `${person.name} को अनब्लॉक किया गया।`,
      time: formatNowTime()
    });
    saveMsgState();
    renderChatRoom();
  });

  chatSendForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const person = msgState.contacts.find((x) => x.id === msgState.activePeerId);
    if (!person) return;

    if (person.blocked) {
      person.messages.push({
        from: "system",
        text: "यह चैट ब्लॉक है। मैसेज भेजने के लिए पहले अनब्लॉक करें।",
        time: formatNowTime()
      });
      saveMsgState();
      renderChatRoom();
      return;
    }

    const txt = (chatMessageInput?.value || "").trim().slice(0, 500);
    if (!txt) return;

    person.messages.push({
      from: "me",
      text: txt,
      time: formatNowTime()
    });
    if (chatMessageInput) chatMessageInput.value = "";
    saveMsgState();
    renderChatRoom();
    renderChatList(searchInput ? searchInput.value : "");
  });
})();
(() => {
  const MSG_KEY = "p750_messages_state_v1";
  const FEED_KEY = "p750_home_feed_v2";
  const SHARE_KEY = "p750_shared_photo_for_chat";

  const homeScr = document.getElementById("homeAppScreen");
  const msgScr = document.getElementById("messageAppScreen");
  const searchScr = document.getElementById("searchAppScreen");
  const navSearchBtn = document.getElementById("navSearchBtn");
  const searchBackHomeBtn = document.getElementById("searchBackHomeBtn");
  const searchBrandHomeBtn = document.getElementById("searchBrandHomeBtn");
  const exploreInput = document.getElementById("exploreSearchInput");
  const peopleListEl = document.getElementById("searchPeopleList");
  const photosGridEl = document.getElementById("searchPhotosGrid");
  const peopleSecEl = document.getElementById("searchPeopleSection");
  const photosSecEl = document.getElementById("searchPhotosSection");
  const previewBoxEl = document.getElementById("searchPhotoPreviewBox");
  const previewTitleEl = document.getElementById("searchPreviewTitle");
  const previewImgEl = document.getElementById("searchPreviewImg");
  const previewMetaEl = document.getElementById("searchPreviewMeta");
  const closePreviewBtn = document.getElementById("searchClosePreviewBtn");
  const previewLikeBtn = document.getElementById("searchPreviewLikeBtn");
  const previewShareBtn = document.getElementById("searchPreviewShareChatBtn");

  if (!searchScr) return;

  let activeFilter = "all";
  let selectedPhotoId = null;

  function safeParse(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeSave(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  function makeFallbackThumb(topText, subText, bg) {
    const c = document.createElement("canvas");
    c.width = 360;
    c.height = 360;
    const ctx = c.getContext("2d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 360, 360);
    ctx.fillStyle = "#ff6a00";
    ctx.font = "bold 34px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(topText, 180, 155);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(subText, 180, 205);
    return c.toDataURL("image/jpeg", 0.82);
  }

  function getPeopleData() {
    const msgData = safeParse(MSG_KEY, null);
    if (msgData && Array.isArray(msgData.contacts) && msgData.contacts.length) {
      return msgData.contacts;
    }
    return [
      { id: "u_neha", name: "neha", inContacts: true, following: true, online: true, lastSeen: "अभी ऑनलाइन" },
      { id: "u_aman", name: "aman", inContacts: true, following: false, online: false, lastSeen: "आज 08:45 AM पर आए थे" }
    ];
  }

  function getPhotosData() {
    const feedData = safeParse(FEED_KEY, null);
    const basePosts =
      feedData && Array.isArray(feedData.posts) && feedData.posts.length
        ? feedData.posts
        : [
            {
              id: "post_neha_1",
              handle: "neha",
              img: makeFallbackThumb("750", "सुबह की चाय ☕", "#24303f"),
              caption: "सुबह की चाय ☕",
              likes: 1,
              liked: false
            }
          ];

    const extraExplore = [
      {
        id: "exp_750_chai",
        handle: "750",
        img: makeFallbackThumb("750", "Tea Time", "#18181b"),
        caption: "750 Tea Time",
        likes: 4,
        liked: false
      },
      {
        id: "exp_750_card",
        handle: "750",
        img: makeFallbackThumb("750", "Brand Card", "#3b1d08"),
        caption: "750 Brand Card",
        likes: 7,
        liked: false
      }
    ];

    return [...basePosts, ...extraExplore];
  }

  function escapeText(v) {
    return String(v || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toggleFollowFromSearch(personId) {
    const msgData = safeParse(MSG_KEY, null);
    if (!msgData || !Array.isArray(msgData.contacts)) return;
    const person = msgData.contacts.find((c) => c.id === personId);
    if (!person) return;
    person.following = !person.following;
    person.messages = Array.isArray(person.messages) ? person.messages : [];
    person.messages.push({
      from: "system",
      text: person.following ? `आपने ${person.name} को फ़ॉलो किया।` : `आपने ${person.name} को अनफ़ॉलो किया।`,
      time: new Date().toLocaleTimeString("hi-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: true })
    });
    safeSave(MSG_KEY, msgData);
    renderSearchResults();
  }

  function openPhotoPreview(photo) {
    if (!photo || !previewBoxEl) return;
    selectedPhotoId = photo.id;
    previewBoxEl.classList.remove("hidden");
    if (previewTitleEl) previewTitleEl.textContent = `${photo.handle} की फ़ोटो`;
    if (previewImgEl) previewImgEl.src = photo.img;
    if (previewMetaEl) {
      previewMetaEl.textContent = `अपलोडर: ${photo.handle} • ${photo.caption || ""} • ${photo.likes || 0} लाइक`;
    }
    if (previewLikeBtn) {
      previewLikeBtn.textContent = photo.liked ? "लाइक किया गया" : "लाइक";
    }
  }

  function renderSearchResults() {
    const query = (exploreInput ? exploreInput.value : "").trim().toLowerCase();
    const people = getPeopleData().filter((p) => !query || String(p.name || "").toLowerCase().includes(query));
    const photos = getPhotosData().filter((ph) => {
      if (!query) return true;
      const cap = String(ph.caption || "").toLowerCase();
      const usr = String(ph.handle || "").toLowerCase();
      return cap.includes(query) || usr.includes(query);
    });

    if (peopleSecEl) {
      peopleSecEl.style.display = activeFilter === "photos" ? "none" : "flex";
    }
    if (photosSecEl) {
      photosSecEl.style.display = activeFilter === "people" ? "none" : "flex";
    }

    if (peopleListEl) {
      if (!people.length) {
        peopleListEl.innerHTML = `<div class="search-empty-note">कोई यूज़र नहीं मिला।</div>`;
      } else {
        peopleListEl.innerHTML = people
          .map((p) => {
            const initial = String(p.name || "U").charAt(0).toUpperCase();
            const connText = p.inContacts ? "कनेक्शन में है" : "कनेक्शन में नहीं";
            const statusText = p.online ? " • Online" : "";
            return `
              <div class="search-person-card">
                <div class="search-person-left">
                  <div class="chat-avatar">${escapeText(initial)}</div>
                  <div>
                    <div class="search-person-name">${escapeText(p.name)}</div>
                    <div class="search-person-sub">${escapeText(connText + statusText)}</div>
                  </div>
                </div>
                <button
                  class="follow-action-btn search-follow-btn ${p.following ? "following" : ""}"
                  data-id="${escapeText(p.id)}"
                  type="button"
                >
                  ${p.following ? "Following" : "Follow"}
                </button>
              </div>
            `;
          })
          .join("");

        peopleListEl.querySelectorAll(".search-follow-btn").forEach((btn) => {
          btn.addEventListener("click", () => toggleFollowFromSearch(btn.dataset.id));
        });
      }
    }

    if (photosGridEl) {
      if (!photos.length) {
        photosGridEl.innerHTML = `<div class="search-empty-note">कोई फ़ोटो नहीं मिली।</div>`;
      } else {
        photosGridEl.innerHTML = photos
          .map(
            (ph) => `
            <button class="search-photo-tile" data-id="${escapeText(ph.id)}" type="button" aria-label="${escapeText(ph.caption || "Photo")}">
              <img src="${ph.img}" alt="${escapeText(ph.caption || "Photo")}" />
            </button>
          `
          )
          .join("");

        photosGridEl.querySelectorAll(".search-photo-tile").forEach((tile) => {
          tile.addEventListener("click", () => {
            const chosen = photos.find((item) => item.id === tile.dataset.id);
            openPhotoPreview(chosen);
          });
        });
      }
    }
  }

  function showSearchView() {
    if (homeScr) {
      homeScr.classList.add("hidden");
      homeScr.style.display = "none";
    }
    if (msgScr) {
      msgScr.classList.add("hidden");
      msgScr.style.display = "none";
    }
    searchScr.classList.remove("hidden");
    searchScr.style.display = "flex";
    renderSearchResults();
    if (exploreInput) {
      setTimeout(() => exploreInput.focus(), 60);
    }
    window.scrollTo(0, 0);
  }

  function hideSearchToHome() {
    searchScr.classList.add("hidden");
    searchScr.style.display = "none";
    if (homeScr) {
      homeScr.classList.remove("hidden");
      homeScr.style.display = "flex";
    }
    window.scrollTo(0, 0);
  }

  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest("#navSearchBtn")) {
        e.preventDefault();
        e.stopPropagation();
        document.querySelectorAll(".glow-nav-btn").forEach((b) => b.classList.remove("active"));
        navSearchBtn?.classList.add("active");
        showSearchView();
      } else if (e.target.closest("#searchBackHomeBtn, #searchBrandHomeBtn")) {
        e.preventDefault();
        e.stopPropagation();
        hideSearchToHome();
      }
    },
    true
  );

  exploreInput?.addEventListener("input", renderSearchResults);

  document.querySelectorAll(".search-tab-btn").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeFilter = tab.dataset.filter || "all";
      document.querySelectorAll(".search-tab-btn").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderSearchResults();
    });
  });

  closePreviewBtn?.addEventListener("click", () => {
    previewBoxEl?.classList.add("hidden");
    selectedPhotoId = null;
  });

  previewLikeBtn?.addEventListener("click", () => {
    if (!selectedPhotoId) return;
    const feedData = safeParse(FEED_KEY, null);
    if (feedData && Array.isArray(feedData.posts)) {
      const target = feedData.posts.find((p) => p.id === selectedPhotoId);
      if (target) {
        target.liked = !target.liked;
        target.likes = target.liked ? (target.likes || 0) + 1 : Math.max(0, (target.likes || 1) - 1);
        safeSave(FEED_KEY, feedData);
        openPhotoPreview(target);
      }
    }
  });

  previewShareBtn?.addEventListener("click", () => {
    if (!selectedPhotoId) return;
    const allPhotos = getPhotosData();
    const target = allPhotos.find((p) => p.id === selectedPhotoId);
    if (!target) return;
    safeSave(SHARE_KEY, {
      img: target.img,
      uploader: target.handle || "750",
      caption: target.caption || ""
    });
    searchScr.classList.add("hidden");
    searchScr.style.display = "none";
    if (msgScr) {
      msgScr.classList.remove("hidden");
      msgScr.style.display = "flex";
    }
  });
})();
(() => {
  const FEED_KEY = "p750_home_feed_v2";
  const MSG_KEY = "p750_messages_state_v1";
  const DAILY_POST_KEY = "p750_daily_photo_limit_v1";
  const STORIES_KEY = "p750_stories_v1";
  const AUTH_KEY = "p750_auth_session_v1";

  const homeScr = document.getElementById("homeAppScreen");
  const msgScr = document.getElementById("messageAppScreen");
  const searchScr = document.getElementById("searchAppScreen");
  const plusScr = document.getElementById("plusUploadScreen");
  const storyScr = document.getElementById("storyStudioScreen");

  const limitPill = document.getElementById("plusDailyLimitPill");
  const pickPhotoBtn = document.getElementById("plusPickPhotoBtn");
  const fileInput = document.getElementById("plusFileInput");
  const previewImg = document.getElementById("plusSelectedImgPreview");
  const emptyPlaceholder = document.getElementById("plusEmptyPlaceholder");
  const titleInput = document.getElementById("plusTitleInput");
  const descInput = document.getElementById("plusDescInput");
  const allowCommentsChk = document.getElementById("plusAllowCommentsChk");
  const publishBtn = document.getElementById("plusPublishPostBtn");
  const statusNote = document.getElementById("plusStatusNote");

  const storyLimitPill = document.getElementById("storyDailyLimitPill");
  const storyPickBtn = document.getElementById("storyPickPhotoBtn");
  const storyFileInput = document.getElementById("storyFileInput");
  const storyPreviewImg = document.getElementById("storyPreviewImg");
  const storyEmptyHint = document.getElementById("storyEmptyHint");
  const storyOverlayBadge = document.getElementById("storyOverlayTextBadge");
  const storyTextInput = document.getElementById("storyCaptionTextInput");
  const storyPublishBtn = document.getElementById("storyPublishBtn");
  const storyStatusNote = document.getElementById("storyStatusNote");
  const storyActiveList = document.getElementById("storyAllActiveList");

  const storyViewer = document.getElementById("storyFullViewer");
  const storyViewerUser = document.getElementById("storyViewerUser");
  const storyViewerImg = document.getElementById("storyViewerImg");
  const storyViewerText = document.getElementById("storyViewerText");
  const storyViewerCloseBtn = document.getElementById("storyViewerCloseBtn");

  let chosenPostDataUrl = "";
  let chosenStoryDataUrl = "";
  let chosenStoryPos = "bottom";

  function todayDateKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function safeRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeWrite(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  function getCurrentUserHandle() {
    const auth = safeRead(AUTH_KEY, null);
    if (auth && auth.username) return String(auth.username).trim();
    const badge = document.getElementById("homeUserBadge");
    if (badge && badge.textContent) {
      return badge.textContent.replace("@", "").trim() || "750";
    }
    return "750";
  }

  function compressImageFile(file, callback) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 900;
        let w = img.width;
        let h = img.height;
        if (w > maxSide || h > maxSide) {
          if (w > h) {
            h = Math.round((h * maxSide) / w);
            w = maxSide;
          } else {
            w = Math.round((w * maxSide) / h);
            h = maxSide;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        callback(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function hasUploadedPhotoToday() {
    const rec = safeRead(DAILY_POST_KEY, { date: "", count: 0 });
    return rec.date === todayDateKey() && rec.count >= 1;
  }

  function updatePlusLimitUI() {
    const done = hasUploadedPhotoToday();
    if (limitPill) {
      limitPill.textContent = done
        ? "आज की लिमिट: 1 / 1 फ़ोटो अपलोड (पूरा हो गया)"
        : "आज की लिमिट: 0 / 1 फ़ोटो अपलोड";
    }
    if (publishBtn) {
      publishBtn.disabled = done;
      publishBtn.textContent = done ? "आज की 1 फ़ोटो अपलोड हो चुकी है" : "फ़ोटो अपलोड करें";
    }
  }

  function getStoriesState() {
    const today = todayDateKey();
    const saved = safeRead(STORIES_KEY, null);
    if (saved && saved.date === today && Array.isArray(saved.items)) {
      return saved;
    }
    return {
      date: today,
      myUploaded: false,
      items: [
        {
          id: "st_neha",
          user: "neha",
          text: "☕ सुबह की चाय और 750!",
          pos: "bottom",
          img: ""
        },
        {
          id: "st_aman",
          user: "aman",
          text: "नया दिन, नई शुरुआत 🔥",
          pos: "bottom",
          img: ""
        }
      ]
    };
  }

  function makeFallbackStoryImg(user, text) {
    const c = document.createElement("canvas");
    c.width = 480;
    c.height = 640;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#161618";
    ctx.fillRect(0, 0, 480, 640);
    ctx.strokeStyle = "#ff6a00";
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, 452, 612);
    ctx.fillStyle = "#ff6a00";
    ctx.font = "bold 46px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("750", 240, 220);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText(`@${user}`, 240, 275);
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(text || "750 Story", 240, 340);
    return c.toDataURL("image/jpeg", 0.82);
  }

  function openStoryFullViewer(item) {
    if (!item || !storyViewer) return;
    if (storyViewerUser) storyViewerUser.textContent = `@${item.user}`;
    if (storyViewerImg) {
      storyViewerImg.src = item.img || makeFallbackStoryImg(item.user, item.text);
    }
    if (storyViewerText) {
      storyViewerText.textContent = item.text || "";
      storyViewerText.className = `story-overlay-badge pos-${item.pos || "bottom"}`;
      storyViewerText.style.display = item.text ? "block" : "none";
    }
    storyViewer.classList.remove("hidden");
  }

  function syncStoriesToMessageStrip() {
    const st = getStoriesState();
    const msgBar = document.getElementById("msgStoriesBar");
    if (msgBar) {
      msgBar.innerHTML = st.items
        .map((item) => {
          const initial = String(item.user || "U").charAt(0).toUpperCase();
          return `
            <button class="story-strip-pill msg-live-story-btn" data-sid="${item.id}" type="button">
              <span class="story-strip-circle">${
                item.img ? `<img src="${item.img}" alt="${item.user}" />` : initial
              }</span>
              <span style="font-size:11px;font-weight:800;">${item.user}</span>
            </button>
          `;
        })
        .join("");

      msgBar.querySelectorAll(".msg-live-story-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const found = st.items.find((x) => x.id === btn.dataset.sid);
          openStoryFullViewer(found);
        });
      });
    }

    if (storyActiveList) {
      storyActiveList.innerHTML = st.items
        .map((item) => {
          const initial = String(item.user || "U").charAt(0).toUpperCase();
          return `
            <button class="story-strip-pill studio-story-btn" data-sid="${item.id}" type="button">
              <span class="story-strip-circle">${
                item.img ? `<img src="${item.img}" alt="${item.user}" />` : initial
              }</span>
              <span style="font-size:11px;font-weight:800;">${item.user}</span>
            </button>
          `;
        })
        .join("");

      storyActiveList.querySelectorAll(".studio-story-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const found = st.items.find((x) => x.id === btn.dataset.sid);
          openStoryFullViewer(found);
        });
      });
    }

    if (storyLimitPill) {
      storyLimitPill.textContent = st.myUploaded
        ? "आज की स्टोरी लिमिट: 1 / 1 (स्टोरी लग चुकी है)"
        : "आज की स्टोरी लिमिट: 0 / 1";
    }
    if (storyPublishBtn) {
      storyPublishBtn.disabled = !!st.myUploaded;
      storyPublishBtn.textContent = st.myUploaded ? "आज की 1 स्टोरी लग चुकी है" : "स्टोरी लगाएं";
    }
  }

  function renderNewPostIntoHomeFeed(postObj) {
    const feedContainer =
      document.getElementById("homeFeedList") ||
      document.querySelector(".home-feed") ||
      document.querySelector("#homeAppScreen main");
    if (!feedContainer) return;

    const card = document.createElement("article");
    card.className = "feed-post-card";
    card.style.cssText =
      "background:#ffffff;color:#0b0b0b;border:2px solid #ff6a00;border-radius:16px;padding:12px;margin-bottom:12px;display:flex;flex-direction:column;gap:8px;";
    const safeTitle = String(postObj.title || "").replace(/</g, "&lt;");
    const safeDesc = String(postObj.desc || "").replace(/</g, "&lt;");
    const safeUser = String(postObj.handle || "750").replace(/</g, "&lt;");
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;font-weight:900;font-size:13px;">
        <span>@${safeUser}</span>
        <span style="color:#ff6a00;font-size:11px;">अभी-अभी</span>
      </div>
      <img src="${postObj.img}" alt="${safeTitle}" style="width:100%;max-height:320px;object-fit:cover;border-radius:12px;" />
      <div style="font-weight:900;font-size:15px;">${safeTitle}</div>
      ${safeDesc ? `<div style="font-size:13px;color:#333;">${safeDesc}</div>` : ""}
      <div style="font-size:11px;font-weight:800;color:#ff6a00;">
        ${postObj.allowComments ? "💬 कमेंट चालू हैं" : "🔒 कमेंट बंद हैं"}
      </div>
    `;
    feedContainer.prepend(card);
  }

  function hideAllScreens() {
    [homeScr, msgScr, searchScr, plusScr, storyScr].forEach((el) => {
      if (el) {
        el.classList.add("hidden");
        el.style.display = "none";
      }
    });
  }

  function openPlusScreen() {
    hideAllScreens();
    if (plusScr) {
      plusScr.classList.remove("hidden");
      plusScr.style.display = "flex";
    }
    updatePlusLimitUI();
    window.scrollTo(0, 0);
  }

  function openStoryScreen() {
    hideAllScreens();
    if (storyScr) {
      storyScr.classList.remove("hidden");
      storyScr.style.display = "flex";
    }
    syncStoriesToMessageStrip();
    window.scrollTo(0, 0);
  }

  function backToHomeScreen() {
    hideAllScreens();
    if (homeScr) {
      homeScr.classList.remove("hidden");
      homeScr.style.display = "flex";
    }
    window.scrollTo(0, 0);
  }

  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest("#navPlusBtn")) {
        e.preventDefault();
        e.stopPropagation();
        document.querySelectorAll(".glow-nav-btn").forEach((b) => b.classList.remove("active"));
        document.getElementById("navPlusBtn")?.classList.add("active");
        openPlusScreen();
        return;
      }
      if (e.target.closest("#homeStoryCircleBtn, #openStoryStudioBtn, .story-add-trigger")) {
        e.preventDefault();
        e.stopPropagation();
        openStoryScreen();
        return;
      }
      if (e.target.closest("#plusBackHomeBtn, #plusBrandHomeBtn, #storyBackBtn")) {
        e.preventDefault();
        e.stopPropagation();
        backToHomeScreen();
      }
    },
    true
  );

  pickPhotoBtn?.addEventListener("click", () => fileInput?.click());
  fileInput?.addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    compressImageFile(f, (dataUrl) => {
      chosenPostDataUrl = dataUrl;
      if (previewImg) {
        previewImg.src = dataUrl;
        previewImg.classList.remove("hidden");
      }
      emptyPlaceholder?.classList.add("hidden");
      if (statusNote) statusNote.textContent = "";
    });
  });

  publishBtn?.addEventListener("click", () => {
    if (hasUploadedPhotoToday()) {
      if (statusNote) statusNote.textContent = "आज की 1 फ़ोटो पहले ही अपलोड हो चुकी है। कल फिर अपलोड करें!";
      updatePlusLimitUI();
      return;
    }
    if (!chosenPostDataUrl) {
      if (statusNote) statusNote.textContent = "कृपया पहले गैलरी से 1 फ़ोटो चुनें।";
      return;
    }
    const title = (titleInput ? titleInput.value : "").trim();
    const desc = (descInput ? descInput.value : "").trim();
    if (!title) {
      if (statusNote) statusNote.textContent = "कृपया फ़ोटो का टाइटल लिखें।";
      return;
    }

    const userHandle = getCurrentUserHandle();
    const fullCaption = desc ? `${title} — ${desc}` : title;
    const newPost = {
      id: `post_${Date.now()}`,
      handle: userHandle,
      img: chosenPostDataUrl,
      title,
      desc,
      caption: fullCaption,
      allowComments: allowCommentsChk ? !!allowCommentsChk.checked : true,
      likes: 0,
      liked: false,
      createdAt: new Date().toISOString()
    };

    const feedData = safeRead(FEED_KEY, { posts: [] });
    feedData.posts = Array.isArray(feedData.posts) ? feedData.posts : [];
    feedData.posts.unshift(newPost);
    safeWrite(FEED_KEY, feedData);

    safeWrite(DAILY_POST_KEY, { date: todayDateKey(), count: 1 });
    renderNewPostIntoHomeFeed(newPost);

    chosenPostDataUrl = "";
    if (titleInput) titleInput.value = "";
    if (descInput) descInput.value = "";
    if (previewImg) {
      previewImg.src = "";
      previewImg.classList.add("hidden");
    }
    emptyPlaceholder?.classList.remove("hidden");
    updatePlusLimitUI();
    if (statusNote) statusNote.textContent = "फ़ोटो होम फ़ीड और सर्च में लाइव हो गई है!";
    setTimeout(backToHomeScreen, 650);
  });

  storyPickBtn?.addEventListener("click", () => storyFileInput?.click());
  storyFileInput?.addEventListener("change", (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    compressImageFile(f, (dataUrl) => {
      chosenStoryDataUrl = dataUrl;
      if (storyPreviewImg) {
        storyPreviewImg.src = dataUrl;
        storyPreviewImg.classList.remove("hidden");
      }
      storyEmptyHint?.classList.add("hidden");
      if (storyStatusNote) storyStatusNote.textContent = "";
    });
  });

  storyTextInput?.addEventListener("input", () => {
    const val = (storyTextInput.value || "").trim();
    if (!storyOverlayBadge) return;
    storyOverlayBadge.textContent = val;
    if (val) {
      storyOverlayBadge.classList.remove("hidden");
    } else {
      storyOverlayBadge.classList.add("hidden");
    }
  });

  document.querySelectorAll(".story-pos-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      chosenStoryPos = btn.dataset.pos || "bottom";
      document.querySelectorAll(".story-pos-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (storyOverlayBadge) {
        storyOverlayBadge.className = `story-overlay-badge pos-${chosenStoryPos}${
          (storyTextInput?.value || "").trim() ? "" : " hidden"
        }`;
      }
    });
  });

  storyPublishBtn?.addEventListener("click", () => {
    const st = getStoriesState();
    if (st.myUploaded) {
      if (storyStatusNote) storyStatusNote.textContent = "आज की 1 स्टोरी पहले ही लग चुकी है!";
      return;
    }
    if (!chosenStoryDataUrl) {
      if (storyStatusNote) storyStatusNote.textContent = "कृपया स्टोरी के लिए 1 फ़ोटो चुनें।";
      return;
    }
    const textVal = (storyTextInput ? storyTextInput.value : "").trim();
    const myUser = getCurrentUserHandle();
    const newStoryItem = {
      id: `st_me_${Date.now()}`,
      user: myUser,
      text: textVal,
      pos: chosenStoryPos,
      img: chosenStoryDataUrl
    };

    st.myUploaded = true;
    st.items = [newStoryItem, ...st.items];
    safeWrite(STORIES_KEY, st);

    const msgData = safeRead(MSG_KEY, null);
    if (msgData && Array.isArray(msgData.contacts)) {
      msgData.contacts.forEach((c) => {
        c.messages = Array.isArray(c.messages) ? c.messages : [];
        c.messages.push({
          from: "system",
          text: `${myUser} ने नई स्टोरी लगाई है${textVal ? `: "${textVal}"` : ""}`,
          time: new Date().toLocaleTimeString("hi-IN", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
          })
        });
      });
      safeWrite(MSG_KEY, msgData);
    }

    chosenStoryDataUrl = "";
    if (storyTextInput) storyTextInput.value = "";
    syncStoriesToMessageStrip();
    if (storyStatusNote) storyStatusNote.textContent = "स्टोरी लग गई है और मैसेज स्क्रीन पर भी लाइव है!";
  });

  storyViewerCloseBtn?.addEventListener("click", () => {
    storyViewer?.classList.add("hidden");
  });

  syncStoriesToMessageStrip();
  updatePlusLimitUI();
})();




