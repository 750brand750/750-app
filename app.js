const STORAGE_KEY = "p750_app_state_v1";
const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

function createSamplePhotoDataUrl(labelText, bgHex) {
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 400;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 400, 400);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 28px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(labelText, 200, 195);
  ctx.font = "bold 18px sans-serif";
  ctx.fillStyle = "#ff6a00";
  ctx.fillText("750 APP", 200, 235);
  return canvas.toDataURL("image/jpeg", 0.8);
}

function getDefaultState() {
  const now = Date.now();
  return {
    currentUser: {
      id: "me_750",
      handle: "@akash_750",
      name: "750 Member",
      bio: "750 ऐप क्रिएटर और मेंबर।"
    },
    users: [
      { id: "me_750", handle: "@akash_750", name: "750 Member", bio: "750 ऐप क्रिएटर और मेंबर।" },
      { id: "u_neha", handle: "@neha", name: "Neha", bio: "डेली फ़ोटो और स्टोरी।" },
      { id: "u_aman", handle: "@aman", name: "Aman", bio: "गेम्स और कम्युनिटी।" },
      { id: "u_riya", handle: "@riya", name: "Riya", bio: "फोटो डायरी।" }
    ],
    followingIds: ["u_neha", "u_aman"],
    stories: [
      {
        id: "st_1",
        userId: "u_neha",
        handle: "@neha",
        photoUrl: createSamplePhotoDataUrl("सुबह की स्टोरी", "#1f2937"),
        text: "24 घंटे वाली फ़ोटो स्टोरी",
        createdAt: now
      },
      {
        id: "st_2",
        userId: "u_aman",
        handle: "@aman",
        photoUrl: createSamplePhotoDataUrl("750 गेम टाइम", "#111827"),
        text: "गेम खेलने का समय!",
        createdAt: now
      }
    ],
    posts: [
      {
        id: "p_1",
        authorId: "u_neha",
        authorHandle: "@neha",
        photoUrl: createSamplePhotoDataUrl("फ़ोटो पोस्ट #1", "#18181b"),
        sharedByHandles: []
      },
      {
        id: "p_2",
        authorId: "u_aman",
        authorHandle: "@aman",
        photoUrl: createSamplePhotoDataUrl("फ़ोटो पोस्ट #2", "#27272a"),
        sharedByHandles: []
      }
    ],
    messages: [
      { id: "m_1", from: "@neha", to: "@akash_750", text: "नमस्ते! 750 ऐप पर स्वागत है।" },
      { id: "m_2", from: "@aman", to: "@akash_750", text: "कैरम या स्नेक खेलें?" }
    ]
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = getDefaultState();
      saveState(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw);
    const now = Date.now();
    parsed.stories = (parsed.stories || []).filter((s) => now - s.createdAt < TWENTY_FOUR_HOURS_MS);
    return parsed;
  } catch (_) {
    return getDefaultState();
  }
}

function saveState(nextState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
}

let state = loadState();
let pendingUploadPhotoUrl = "";
let pendingStoryPhotoUrl = "";
let shareTargetPostId = null;
let activeGameInterval = null;

function clearActiveGameLoop() {
  if (activeGameInterval) {
    clearInterval(activeGameInterval);
    activeGameInterval = null;
  }
}

function switchView(viewId) {
  clearActiveGameLoop();
  document.querySelectorAll(".view-section").forEach((sec) => {
    sec.classList.toggle("active", sec.id === viewId);
  });
  document.querySelectorAll(".nav-icon-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewId);
  });
  if (viewId === "view-home") {
    renderHomeStories();
    renderFeed();
  } else if (viewId === "view-search") {
    renderSearchResults("");
  } else if (viewId === "view-games") {
    const activeBtn = document.querySelector(".game-select-btn.active");
    renderGame(activeBtn ? activeBtn.dataset.game : "carrom");
  } else if (viewId === "view-profile") {
    renderProfile();
  } else if (viewId === "view-messages") {
    renderMessagesView();
  }
}

function readImageFileAsDataUrl(file, callback) {
  if (!file || !file.type.startsWith("image/")) return;
  const reader = new FileReader();
  reader.onload = () => callback(String(reader.result));
  reader.readAsDataURL(file);
}

/* STORIES (24h photo + text only) */
function renderHomeStories() {
  const strip = document.getElementById("homeStoryStrip");
  if (!strip) return;
  const now = Date.now();
  state.stories = state.stories.filter((s) => now - s.createdAt < TWENTY_FOUR_HOURS_MS);
  saveState(state);

  let html = `
    <button id="addMyStoryBtn" class="story-item" type="button">
      <span class="story-ring"><span class="story-avatar">+</span></span>
      <span class="story-label">स्टोरी लगाएं</span>
    </button>
  `;

  state.stories.forEach((st) => {
    const initial = (st.handle || "@U").replace("@", "").charAt(0).toUpperCase();
    html += `
      <button class="story-item view-story-btn" data-story-id="${st.id}" type="button">
        <span class="story-ring"><span class="story-avatar"><img src="${st.photoUrl}" alt="${st.handle}" /></span></span>
        <span class="story-label">${st.handle} (${initial})</span>
      </button>
    `;
  });

  strip.innerHTML = html;

  document.getElementById("addMyStoryBtn")?.addEventListener("click", () => {
    openStoryModal(null, true);
  });

  strip.querySelectorAll(".view-story-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const found = state.stories.find((x) => x.id === btn.dataset.storyId);
      if (found) openStoryModal(found, false);
    });
  });
}

function openStoryModal(storyObj, showCreator) {
  const modal = document.getElementById("storyModal");
  const title = document.getElementById("storyModalTitle");
  const body = document.getElementById("storyModalBody");
  const creator = document.getElementById("createStoryForm");
  if (!modal || !title || !body || !creator) return;

  pendingStoryPhotoUrl = "";
  const storyPhotoInput = document.getElementById("storyPhotoInput");
  const storyTextInput = document.getElementById("storyTextInput");
  if (storyPhotoInput) storyPhotoInput.value = "";
  if (storyTextInput) storyTextInput.value = "";

  if (storyObj) {
    title.textContent = `${storyObj.handle} की स्टोरी (24h)`;
    body.innerHTML = `
      <img src="${storyObj.photoUrl}" alt="Story Photo" />
      <p><strong>${storyObj.text || ""}</strong></p>
    `;
    creator.style.display = showCreator ? "block" : "none";
  } else {
    title.textContent = "नई 24 घंटे की फ़ोटो स्टोरी";
    body.innerHTML = `<p class="helper-copy">केवल फ़ोटो और टेक्स्ट जोड़ें।</p>`;
    creator.style.display = "block";
  }

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeStoryModal() {
  const modal = document.getElementById("storyModal");
  if (!modal) return;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

/* INSTAGRAM STYLE FEED + SHARE INSIDE APP */
function renderFeed() {
  const container = document.getElementById("feedContainer");
  if (!container) return;

  container.innerHTML = state.posts
    .map((post) => {
      const letter = (post.authorHandle || "@U").replace("@", "").charAt(0).toUpperCase();
      const sharedLine =
        post.sharedByHandles && post.sharedByHandles.length > 0
          ? `<div class="shared-tag">ऐप में शेयर किया गया: ${post.sharedByHandles.join(", ")}</div>`
          : "";
      return `
        <article class="insta-post">
          <div class="insta-post-header">
            <div class="insta-user-left">
              <span class="mini-avatar">${letter}</span>
              <span class="insta-handle">${post.authorHandle}</span>
            </div>
          </div>
          <div class="insta-photo-wrap">
            <img src="${post.photoUrl}" alt="User Photo" />
          </div>
          <div class="insta-post-actions">
            <span class="insta-handle">${post.authorHandle}</span>
            <button class="btn-share-app share-post-trigger" data-post-id="${post.id}" type="button">शेयर करें</button>
          </div>
          ${sharedLine}
        </article>
      `;
    })
    .join("");

  container.querySelectorAll(".share-post-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      openShareModal(btn.dataset.postId);
    });
  });
}

function openShareModal(postId) {
  shareTargetPostId = postId;
  const modal = document.getElementById("shareModal");
  const choices = document.getElementById("shareUserChoices");
  const confirmMsg = document.getElementById("shareConfirmMsg");
  if (!modal || !choices) return;
  if (confirmMsg) confirmMsg.textContent = "";

  choices.innerHTML = state.users
    .filter((u) => u.id !== state.currentUser.id)
    .map(
      (u) => `
      <button class="btn-saffron share-to-user-btn" data-handle="${u.handle}" type="button">
        ${u.handle} (${u.name}) को ऐप में शेयर करें
      </button>
    `
    )
    .join("");

  choices.querySelectorAll(".share-to-user-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetHandle = btn.dataset.handle;
      const post = state.posts.find((p) => p.id === shareTargetPostId);
      if (post) {
        if (!post.sharedByHandles.includes(targetHandle)) {
          post.sharedByHandles.push(targetHandle);
        }
        state.messages.push({
          id: "m_" + Date.now(),
          from: state.currentUser.handle,
          to: targetHandle,
          text: `फ़ोटो शेयर की गई (${post.authorHandle} की फ़ोटो)`
        });
        saveState(state);
        renderFeed();
        if (confirmMsg) confirmMsg.textContent = `${targetHandle} को ऐप के भीतर फ़ोटो शेयर हो गई!`;
      }
    });
  });

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeShareModal() {
  const modal = document.getElementById("shareModal");
  if (!modal) return;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  shareTargetPostId = null;
}

/* SEARCH ANY ID */
function renderSearchResults(queryText) {
  const box = document.getElementById("searchResultsList");
  if (!box) return;
  const q = (queryText || "").trim().toLowerCase();
  const matches = state.users.filter(
    (u) => !q || u.handle.toLowerCase().includes(q) || u.name.toLowerCase().includes(q)
  );

  box.innerHTML = matches
    .map((u) => {
      const isFollowing = state.followingIds.includes(u.id);
      return `
        <div class="user-row">
          <div>
            <strong>${u.handle}</strong>
            <div class="helper-copy">${u.name}</div>
          </div>
          <button class="btn-saffron search-follow-btn" style="width:auto;padding:7px 12px;" data-uid="${u.id}" type="button">
            ${isFollowing ? "Following" : "Follow"}
          </button>
        </div>
      `;
    })
    .join("");

  box.querySelectorAll(".search-follow-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleFollow(btn.dataset.uid);
      renderSearchResults(document.getElementById("searchIdInput")?.value || "");
    });
  });
}

function toggleFollow(userId) {
  if (userId === state.currentUser.id) return;
  if (state.followingIds.includes(userId)) {
    state.followingIds = state.followingIds.filter((id) => id !== userId);
  } else {
    state.followingIds.push(userId);
  }
  saveState(state);
}

/* PROFILE (Follow/Unfollow, Bio, Message Icon, Own Story) */
function renderProfile() {
  const container = document.getElementById("profileContainer");
  if (!container) return;

  const myStory = state.stories.find((s) => s.userId === state.currentUser.id);
  const storyBlock = myStory
    ? `<div class="profile-story-preview">
        <strong>मेरी 24h स्टोरी:</strong> ${myStory.text || ""}
        <img src="${myStory.photoUrl}" alt="My Story" />
      </div>`
    : `<div class="profile-story-preview"><span>अभी कोई 24h स्टोरी नहीं लगी है।</span></div>`;

  const otherUsersHtml = state.users
    .filter((u) => u.id !== state.currentUser.id)
    .map((u) => {
      const following = state.followingIds.includes(u.id);
      return `
        <div class="user-row">
          <div>
            <strong>${u.handle}</strong>
            <div class="helper-copy">${u.bio}</div>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="btn-saffron prof-follow-btn" style="width:auto;padding:6px 10px;" data-uid="${u.id}" type="button">
              ${following ? "Unfollow" : "Follow"}
            </button>
            <button class="btn-outline-dark prof-msg-btn" data-handle="${u.handle}" type="button">✉️</button>
          </div>
        </div>
      `;
    })
    .join("");

  container.innerHTML = `
    <div class="profile-header-box">
      <div class="profile-top-bar">
        <div>
          <h2 class="section-heading" style="margin-bottom:2px;">${state.currentUser.handle}</h2>
          <span class="helper-copy">Following: ${state.followingIds.length}</span>
        </div>
        <button id="profileMsgShortcutBtn" class="mail-btn" type="button" title="Messages">✉️</button>
      </div>
      <div class="profile-bio-box">
        <strong>Bio:</strong> ${state.currentUser.bio}
      </div>
      <input id="editBioInput" class="input-control" type="text" value="${state.currentUser.bio}" placeholder="अपना Bio लिखें..." />
      <button id="saveBioBtn" class="btn-saffron" type="button">Bio सेव करें</button>
      ${storyBlock}
      <div class="sub-label">अन्य प्रोफ़ाइल (Follow / Unfollow / मैसेज)</div>
      <div class="user-list">${otherUsersHtml}</div>
    </div>
  `;

  document.getElementById("saveBioBtn")?.addEventListener("click", () => {
    const val = (document.getElementById("editBioInput")?.value || "").trim();
    state.currentUser.bio = val || "750 मेंबर";
    saveState(state);
    renderProfile();
  });

  document.getElementById("profileMsgShortcutBtn")?.addEventListener("click", () => {
    switchView("view-messages");
  });

  container.querySelectorAll(".prof-follow-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleFollow(btn.dataset.uid);
      renderProfile();
    });
  });

  container.querySelectorAll(".prof-msg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchView("view-messages");
      const sel = document.getElementById("dmRecipientSelect");
      if (sel) sel.value = btn.dataset.handle;
    });
  });
}

/* MESSAGES VIEW (Followed Stories Top + Line Messages Below) */
function renderMessagesView() {
  const storyStrip = document.getElementById("followingStoryStrip");
  const msgBox = document.getElementById("messagesListBox");
  const selectEl = document.getElementById("dmRecipientSelect");

  if (storyStrip) {
    const followedStories = state.stories.filter((s) => state.followingIds.includes(s.userId));
    storyStrip.innerHTML = followedStories.length
      ? followedStories
          .map(
            (st) => `
          <button class="story-item follow-story-open" data-story-id="${st.id}" type="button">
            <span class="story-ring"><span class="story-avatar"><img src="${st.photoUrl}" alt="${st.handle}" /></span></span>
            <span class="story-label">${st.handle}</span>
          </button>
        `
          )
          .join("")
      : `<span class="helper-copy">फ़ॉलो किए गए लोगों की स्टोरी यहाँ दिखेगी।</span>`;

    storyStrip.querySelectorAll(".follow-story-open").forEach((btn) => {
      btn.addEventListener("click", () => {
        const st = state.stories.find((x) => x.id === btn.dataset.storyId);
        if (st) openStoryModal(st, false);
      });
    });
  }

  if (msgBox) {
    msgBox.innerHTML = state.messages.length
      ? state.messages
          .map((m) => `<div class="msg-bubble"><strong>${m.from} → ${m.to}:</strong> ${m.text}</div>`)
          .join("")
      : `<div class="helper-copy">अभी कोई मैसेज नहीं है।</div>`;
  }

  if (selectEl) {
    selectEl.innerHTML = state.users
      .filter((u) => u.id !== state.currentUser.id)
      .map((u) => `<option value="${u.handle}">${u.handle}</option>`)
      .join("");
  }
}

/* 7 DISTINCT GAMES */
function renderGame(gameKey) {
  clearActiveGameLoop();
  const stage = document.getElementById("gameStage");
  if (!stage) return;

  if (gameKey === "carrom") {
    stage.innerHTML = `
      <h3 style="color:#ff6a00;margin-bottom:8px;">कैरम (Carrom Striker)</h3>
      <canvas id="carromCanvas" width="320" height="220" style="width:100%;max-width:340px;background:#1f140c;border:2px solid #ff6a00;border-radius:10px;display:block;margin:0 auto 8px;"></canvas>
      <button id="shootCarromBtn" class="btn-saffron" type="button">स्ट्राइकर चलाएं</button>
      <p id="carromStatus" class="status-note" style="color:#ffffff;">निशाना लगाएं और स्ट्राइकर चलाएं।</p>
    `;
    const canvas = document.getElementById("carromCanvas");
    const ctx = canvas.getContext("2d");
    let strikerX = 160;
    let strikerY = 185;
    let vx = 0;
    let vy = 0;
    const coins = [
      { x: 160, y: 95, r: 9, color: "#ffffff", potted: false },
      { x: 142, y: 82, r: 9, color: "#ff6a00", potted: false },
      { x: 178, y: 82, r: 9, color: "#ffffff", potted: false }
    ];

    function drawCarrom() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const pockets = [
        [14, 14],
        [306, 14],
        [14, 206],
        [306, 206]
      ];
      pockets.forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px, py, 11, 0, Math.PI * 2);
        ctx.fillStyle = "#0b0b0b";
        ctx.fill();
      });

      coins.forEach((c) => {
        if (c.potted) return;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fillStyle = c.color;
        ctx.fill();
      });

      ctx.beginPath();
      ctx.arc(strikerX, strikerY, 11, 0, Math.PI * 2);
      ctx.fillStyle = "#ff6a00";
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    canvas.addEventListener("click", (e) => {
      const rect = canvas.getBoundingClientRect();
      const clickX = ((e.clientX - rect.left) / rect.width) * canvas.width;
      strikerX = Math.max(30, Math.min(canvas.width - 30, clickX));
      drawCarrom();
    });

    document.getElementById("shootCarromBtn")?.addEventListener("click", () => {
      vx = (Math.random() - 0.5) * 6;
      vy = -5.5;
    });

    drawCarrom();
    activeGameInterval = setInterval(() => {
      if (Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05) {
        strikerX += vx;
        strikerY += vy;
        vx *= 0.97;
        vy *= 0.97;
        if (strikerX < 14 || strikerX > canvas.width - 14) vx *= -1;
        if (strikerY < 14 || strikerY > canvas.height - 14) vy *= -1;

        coins.forEach((c) => {
          if (c.potted) return;
          const dx = c.x - strikerX;
          const dy = c.y - strikerY;
          const dist = Math.hypot(dx, dy);
          if (dist < c.r + 11) {
            c.x += dx * 0.45;
            c.y += dy * 0.45;
          }
          if (
            (c.x < 24 && c.y < 24) ||
            (c.x > 296 && c.y < 24) ||
            (c.x < 24 && c.y > 196) ||
            (c.x > 296 && c.y > 196)
          ) {
            c.potted = true;
          }
        });

        if (strikerY < 25) {
          strikerY = 185;
          vx = 0;
          vy = 0;
        }
        drawCarrom();
      }
    }, 25);
    return;
  }

  if (gameKey === "snake") {
    stage.innerHTML = `
      <h3 style="color:#ff6a00;margin-bottom:6px;">सांप (Classic Snake)</h3>
      <canvas id="snakeCanvas" width="280" height="180" style="width:100%;max-width:320px;background:#0b0b0b;border:2px solid #ff6a00;border-radius:10px;display:block;margin:0 auto 8px;"></canvas>
      <div style="display:flex;justify-content:center;gap:8px;">
        <button class="btn-outline-dark snake-dir" data-d="U" type="button">↑</button>
        <button class="btn-outline-dark snake-dir" data-d="L" type="button">←</button>
        <button class="btn-outline-dark snake-dir" data-d="D" type="button">↓</button>
        <button class="btn-outline-dark snake-dir" data-d="R" type="button">→</button>
      </div>
      <p id="snakeScore" class="status-note" style="color:#ffffff;">स्कोर: 0</p>
    `;
    const canvas = document.getElementById("snakeCanvas");
    const ctx = canvas.getContext("2d");
    const grid = 14;
    let snake = [{ x: 70, y: 70 }];
    let dir = { x: grid, y: 0 };
    let food = { x: 140, y: 70 };
    let score = 0;

    stage.querySelectorAll(".snake-dir").forEach((b) => {
      b.addEventListener("click", () => {
        const d = b.dataset.d;
        if (d === "U" && dir.y === 0) dir = { x: 0, y: -grid };
        if (d === "D" && dir.y === 0) dir = { x: 0, y: grid };
        if (d === "L" && dir.x === 0) dir = { x: -grid, y: 0 };
        if (d === "R" && dir.x === 0) dir = { x: grid, y: 0 };
      });
    });

    activeGameInterval = setInterval(() => {
      const head = {
        x: (snake[0].x + dir.x + canvas.width) % canvas.width,
        y: (snake[0].y + dir.y + canvas.height) % canvas.height
      };
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        score += 1;
        const scoreEl = document.getElementById("snakeScore");
        if (scoreEl) scoreEl.textContent = `स्कोर: ${score}`;
        food = {
          x: Math.floor(Math.random() * (canvas.width / grid)) * grid,
          y: Math.floor(Math.random() * (canvas.height / grid)) * grid
        };
      } else {
        snake.pop();
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#ff6a00";
      ctx.fillRect(food.x, food.y, grid - 2, grid - 2);
      ctx.fillStyle = "#ffffff";
      snake.forEach((seg) => ctx.fillRect(seg.x, seg.y, grid - 2, grid - 2));
    }, 150);
    return;
  }

  if (gameKey === "colorpour") {
    stage.innerHTML = `
      <h3 style="color:#ff6a00;margin-bottom:8px;">गिलास कलर (Color Pour Sort)</h3>
      <p class="helper-copy" style="color:#d1d5db;">किसी एक गिलास को चुनें और दूसरे गिलास में रंग डालें।</p>
      <div id="glassesRow" style="display:flex;justify-content:center;gap:14px;margin:12px 0;"></div>
      <p id="pourMsg" class="status-note" style="color:#ffffff;">एक गिलास पर टैप करें</p>
    `;
    let glasses = [
      ["#ff6a00", "#ffffff", "#ff6a00"],
      ["#ffffff", "#ff6a00", "#ffffff"],
      []
    ];
    let selectedIdx = null;

    function renderGlasses() {
      const row = document.getElementById("glassesRow");
      if (!row) return;
      row.innerHTML = glasses
        .map((colors, idx) => {
          const borderCol = selectedIdx === idx ? "#ff6a00" : "#ffffff";
          const layers = colors
            .map((col) => `<div style="width:100%;height:22px;background:${col};border-top:1px solid #0b0b0b;"></div>`)
            .join("");
          return `
            <button class="glass-cup" data-idx="${idx}" type="button" style="width:64px;height:86px;border:3px solid ${borderCol};border-radius:0 0 12px 12px;background:#18181b;display:flex;flex-direction:column-reverse;overflow:hidden;cursor:pointer;">
              ${layers}
            </button>
          `;
        })
        .join("");

      row.querySelectorAll(".glass-cup").forEach((cup) => {
        cup.addEventListener("click", () => {
          const idx = Number(cup.dataset.idx);
          const msg = document.getElementById("pourMsg");
          if (selectedIdx === null) {
            if (glasses[idx].length === 0) return;
            selectedIdx = idx;
            if (msg) msg.textContent = `गिलास #${idx + 1} चुना गया — अब दूसरे गिलास पर टैप करें।`;
          } else if (selectedIdx === idx) {
            selectedIdx = null;
            if (msg) msg.textContent = "चयन रद्द किया गया।";
          } else {
            if (glasses[idx].length < 3) {
              const poured = glasses[selectedIdx].pop();
              if (poured) glasses[idx].push(poured);
              if (msg) msg.textContent = `गिलास #${selectedIdx + 1} से गिलास #${idx + 1} में रंग डाला गया!`;
            }
            selectedIdx = null;
          }
          renderGlasses();
        });
      });
    }
    renderGlasses();
    return;
  }

  if (gameKey === "subway") {
    stage.innerHTML = `
      <h3 style="color:#ff6a00;margin-bottom:6px;">सबवे रनर (Subway Lane Runner)</h3>
      <canvas id="subwayCanvas" width="270" height="190" style="width:100%;max-width:320px;background:#121212;border:2px solid #ff6a00;border-radius:10px;display:block;margin:0 auto 8px;"></canvas>
      <div style="display:flex;justify-content:center;gap:12px;">
        <button id="laneLeftBtn" class="btn-saffron" style="width:auto;padding:8px 18px;" type="button">← बाएं</button>
        <button id="laneRightBtn" class="btn-saffron" style="width:auto;padding:8px 18px;" type="button">दाएं →</button>
      </div>
      <p id="subwayScore" class="status-note" style="color:#ffffff;">दूरी: 0</p>
    `;
    const canvas = document.getElementById("subwayCanvas");
    const ctx = canvas.getContext("2d");
    const lanes = [45, 135, 225];
    let playerLane = 1;
    let obsLane = Math.floor(Math.random() * 3);
    let obsY = 0;
    let dist = 0;

    document.getElementById("laneLeftBtn")?.addEventListener("click", () => {
      playerLane = Math.max(0, playerLane - 1);
    });
    document.getElementById("laneRightBtn")?.addEventListener("click", () => {
      playerLane = Math.min(2, playerLane + 1);
    });

    activeGameInterval = setInterval(() => {
      obsY += 8;
      if (obsY > canvas.height) {
        obsY = 0;
        obsLane = Math.floor(Math.random() * 3);
        dist += 10;
        const sc = document.getElementById("subwayScore");
        if (sc) sc.textContent = `दूरी: ${dist}`;
      }
      if (obsY > 140 && obsY < 175 && obsLane === playerLane) {
        dist = 0;
        obsY = 0;
        const sc = document.getElementById("subwayScore");
        if (sc) sc.textContent = "टकराव! फिर से शुरू (दूरी: 0)";
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "#2e2e2e";
      [90, 180].forEach((x) => {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      });

      ctx.fillStyle = "#ff6a00";
      ctx.fillRect(obsLane * 90 + 25, obsY, 40, 24);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(playerLane * 90 + 25, 150, 40, 26);
    }, 55);
    return;
  }

  if (gameKey === "taprush") {
    let taps = 0;
    stage.innerHTML = `
      <h3 style="color:#ff6a00;margin-bottom:8px;">टैप रश (Tap Rush)</h3>
      <button id="tapTargetBtn" class="btn-saffron" style="padding:22px;font-size:18px;" type="button">यहाँ तेज़ टैप करें!</button>
      <p id="tapCountDisplay" class="status-note" style="color:#ffffff;">टैप स्कोर: 0</p>
    `;
    document.getElementById("tapTargetBtn")?.addEventListener("click", () => {
      taps += 1;
      const el = document.getElementById("tapCountDisplay");
      if (el) el.textContent = `टैप स्कोर: ${taps}`;
    });
    return;
  }

  if (gameKey === "tictactoe") {
    let board = Array(9).fill("");
    let turn = "X";
    stage.innerHTML = `
      <h3 style="color:#ff6a00;margin-bottom:8px;">टिक-टैक-टो (XO)</h3>
      <div id="xoGrid" style="display:grid;grid-template-columns:repeat(3,64px);gap:6px;justify-content:center;margin-bottom:8px;"></div>
      <p id="xoStatus" class="status-note" style="color:#ffffff;">बारी: X</p>
    `;
    const gridEl = document.getElementById("xoGrid");
    function drawXo() {
      if (!gridEl) return;
      gridEl.innerHTML = board
        .map(
          (val, idx) =>
            `<button class="xo-cell" data-idx="${idx}" type="button" style="height:64px;font-size:22px;font-weight:900;background:#1c1c1c;color:#ff6a00;border:1.5px solid #ffffff;border-radius:8px;cursor:pointer;">${val}</button>`
        )
        .join("");
      gridEl.querySelectorAll(".xo-cell").forEach((cell) => {
        cell.addEventListener("click", () => {
          const i = Number(cell.dataset.idx);
          if (board[i]) return;
          board[i] = turn;
          turn = turn === "X" ? "O" : "X";
          const st = document.getElementById("xoStatus");
          if (st) st.textContent = `बारी: ${turn}`;
          drawXo();
        });
      });
    }
    drawXo();
    return;
  }

  // 7th game: memory
  const symbols = ["🔥", "⚡", "🔥", "⚡"];
  let revealed = Array(4).fill(false);
  let firstIdx = null;
  stage.innerHTML = `
    <h3 style="color:#ff6a00;margin-bottom:8px;">मेमोरी कार्ड (Memory)</h3>
    <div id="memGrid" style="display:grid;grid-template-columns:repeat(2,74px);gap:10px;justify-content:center;"></div>
  `;
  const memGrid = document.getElementById("memGrid");
  function drawMem() {
    if (!memGrid) return;
    memGrid.innerHTML = symbols
      .map(
        (sym, idx) =>
          `<button class="mem-card" data-idx="${idx}" type="button" style="height:74px;font-size:26px;background:#1c1c1c;color:#ffffff;border:1.5px solid #ff6a00;border-radius:10px;cursor:pointer;">${revealed[idx] ? sym : "?"}</button>`
      )
      .join("");
    memGrid.querySelectorAll(".mem-card").forEach((c) => {
      c.addEventListener("click", () => {
        const i = Number(c.dataset.idx);
        if (revealed[i]) return;
        revealed[i] = true;
        if (firstIdx === null) {
          firstIdx = i;
        } else {
          if (symbols[firstIdx] !== symbols[i]) {
            const prev = firstIdx;
            setTimeout(() => {
              revealed[prev] = false;
              revealed[i] = false;
              drawMem();
            }, 450);
          }
          firstIdx = null;
        }
        drawMem();
      });
    });
  }
  drawMem();
}

/* EVENT BINDINGS */
document.querySelectorAll(".nav-icon-btn").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

document.getElementById("openMessagesTopBtn")?.addEventListener("click", () => {
  switchView("view-messages");
});

document.getElementById("backFromMessagesBtn")?.addEventListener("click", () => {
  switchView("view-home");
});

document.getElementById("searchIdInput")?.addEventListener("input", (e) => {
  renderSearchResults(e.target.value);
});

document.getElementById("photoFileInput")?.addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  readImageFileAsDataUrl(file, (dataUrl) => {
    pendingUploadPhotoUrl = dataUrl;
    const prev = document.getElementById("uploadPreviewBox");
    if (prev) prev.innerHTML = `<img src="${dataUrl}" alt="Preview" />`;
  });
});

document.getElementById("uploadPhotoBtn")?.addEventListener("click", () => {
  const msg = document.getElementById("uploadStatusMsg");
  if (!pendingUploadPhotoUrl) {
    if (msg) msg.textContent = "कृपया पहले एक फ़ोटो चुनें।";
    return;
  }
  state.posts.unshift({
    id: "p_" + Date.now(),
    authorId: state.currentUser.id,
    authorHandle: state.currentUser.handle,
    photoUrl: pendingUploadPhotoUrl,
    sharedByHandles: []
  });
  saveState(state);
  pendingUploadPhotoUrl = "";
  const fileIn = document.getElementById("photoFileInput");
  const prev = document.getElementById("uploadPreviewBox");
  if (fileIn) fileIn.value = "";
  if (prev) prev.textContent = "फ़ोटो अपलोड हो गई!";
  if (msg) msg.textContent = "फ़ोटो फ़ीड में जुड़ गई है।";
  switchView("view-home");
});

document.querySelectorAll(".game-select-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".game-select-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderGame(btn.dataset.game);
  });
});

document.getElementById("storyPhotoInput")?.addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  readImageFileAsDataUrl(file, (dataUrl) => {
    pendingStoryPhotoUrl = dataUrl;
  });
});

document.getElementById("publishStoryBtn")?.addEventListener("click", () => {
  const textVal = (document.getElementById("storyTextInput")?.value || "").trim();
  if (!pendingStoryPhotoUrl) return;
  state.stories.unshift({
    id: "st_" + Date.now(),
    userId: state.currentUser.id,
    handle: state.currentUser.handle,
    photoUrl: pendingStoryPhotoUrl,
    text: textVal,
    createdAt: Date.now()
  });
  saveState(state);
  closeStoryModal();
  renderHomeStories();
  if (document.getElementById("view-profile")?.classList.contains("active")) {
    renderProfile();
  }
});

document.getElementById("closeStoryModalBtn")?.addEventListener("click", closeStoryModal);
document.getElementById("closeShareModalBtn")?.addEventListener("click", closeShareModal);

document.getElementById("sendDmBtn")?.addEventListener("click", () => {
  const toHandle = document.getElementById("dmRecipientSelect")?.value;
  const inputEl = document.getElementById("dmTextInput");
  const txt = (inputEl?.value || "").trim();
  if (!toHandle || !txt) return;
  state.messages.push({
    id: "m_" + Date.now(),
    from: state.currentUser.handle,
    to: toHandle,
    text: txt
  });
  saveState(state);
  if (inputEl) inputEl.value = "";
  renderMessagesView();
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

// Initial Render
renderHomeStories();
renderFeed();
