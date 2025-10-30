// ===== Cookie helpers (simple) =====
const cookie = {
  set(name, value, days = 365) {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
  },
  get(name) {
    return document.cookie
      .split("; ")
      .map((v) => v.split("="))
      .reduce((acc, [k, v]) => ({ ...acc, [decodeURIComponent(k)]: decodeURIComponent(v || "") }), {})[name];
  },
  del(name) {
    document.cookie = `${encodeURIComponent(name)}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }
};

// ===== DOM =====
const likeBtn = document.getElementById("likeBtn");
const dislikeBtn = document.getElementById("dislikeBtn");
const likeCountEl = document.getElementById("likeCount");
const dislikeCountEl = document.getElementById("dislikeCount");
const commentInput = document.getElementById("commentInput");
const submitCommentBtn = document.getElementById("submitComment");
const commentsList = document.getElementById("commentsList");
const resetBtn = document.getElementById("resetBtn");
const toast = document.getElementById("toast");

// ===== Local state (also mirrored in cookies) =====
let likes = 0;
let dislikes = 0;
let comments = []; // single comment spec, but keep array for extensibility
let choice = null; // "like" | "dislike" | null

// ===== Init from cookies =====
function loadFromCookies() {
  const cLikes = parseInt(cookie.get("likes") || "0", 10);
  const cDislikes = parseInt(cookie.get("dislikes") || "0", 10);
  const cChoice = cookie.get("choice") || null;
  const cComments = cookie.get("comments");

  likes = Number.isFinite(cLikes) ? cLikes : 0;
  dislikes = Number.isFinite(cDislikes) ? cDislikes : 0;
  choice = cChoice;

  try {
    comments = cComments ? JSON.parse(cComments) : [];
  } catch {
    comments = [];
  }

  likeCountEl.textContent = String(likes);
  dislikeCountEl.textContent = String(dislikes);

  renderComments();
  reflectChoiceUI();
  reflectCommentLock();
}

function renderComments() {
  commentsList.innerHTML = "";
  comments.forEach((text) => {
    const div = document.createElement("div");
    div.className = "comment";
    div.textContent = text;
    commentsList.appendChild(div);
  });
}

function reflectChoiceUI() {
  likeBtn.classList.toggle("selected", choice === "like");
  dislikeBtn.classList.toggle("selected", choice === "dislike");

  // Once chosen, disable both to prevent multiple votes
  const voted = choice === "like" || choice === "dislike";
  likeBtn.disabled = voted;
  dislikeBtn.disabled = voted;
}

function reflectCommentLock() {
  const hasComment = comments.length > 0; // one comment per user
  commentInput.disabled = hasComment;
  submitCommentBtn.disabled = hasComment || commentInput.value.trim().length === 0;
}

// ===== Event handlers =====
likeBtn.addEventListener("click", () => {
  if (choice) return;
  likes += 1;
  choice = "like";
  likeCountEl.textContent = String(likes);
  likeBtn.classList.add("bump");
  setTimeout(() => likeBtn.classList.remove("bump"), 250);
  persist();
  reflectChoiceUI();
});

dislikeBtn.addEventListener("click", () => {
  if (choice) return;
  dislikes += 1;
  choice = "dislike";
  dislikeCountEl.textContent = String(dislikes);
  dislikeBtn.classList.add("bump");
  setTimeout(() => dislikeBtn.classList.remove("bump"), 250);
  persist();
  reflectChoiceUI();
});

commentInput.addEventListener("input", () => {
  reflectCommentLock();
});

submitCommentBtn.addEventListener("click", () => {
  const text = commentInput.value.trim();
  if (!text || comments.length > 0) return; // only one comment allowed

  comments = [text];
  commentInput.value = "";
  renderComments();
  persist();
  reflectCommentLock();
});

resetBtn.addEventListener("click", () => {
  // Clear cookies & local state
  cookie.del("likes");
  cookie.del("dislikes");
  cookie.del("choice");
  cookie.del("comments");

  likes = 0;
  dislikes = 0;
  comments = [];
  choice = null;

  likeCountEl.textContent = "0";
  dislikeCountEl.textContent = "0";
  commentsList.innerHTML = "";
  commentInput.value = "";

  reflectChoiceUI();
  reflectCommentLock();

  // Little confirmation
  toast.textContent = "Your vote & comment were reset.";
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
});

// ===== Persistence =====
function persist() {
  cookie.set("likes", String(likes));
  cookie.set("dislikes", String(dislikes));
  if (choice) cookie.set("choice", choice);
  cookie.set("comments", JSON.stringify(comments));
}

// ===== Boot =====
loadFromCookies();
reflectCommentLock();
