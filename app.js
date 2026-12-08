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


