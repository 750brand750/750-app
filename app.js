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
