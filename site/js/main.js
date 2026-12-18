const tabs = [...document.querySelectorAll("[data-tab]")];
const panels = [...document.querySelectorAll(".page-panel")];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let activePanel = panels.find((panel) => !panel.hidden) || null;

function showPanel(name, moveFocus = false) {
  const nextPanel = document.getElementById(`panel-${name}`);
  if (!nextPanel) return;

  tabs.forEach((tab) => {
    const active = tab.dataset.tab === name;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    if (active && moveFocus) tab.focus();
  });
  positionNavIndicator(true);

  if (nextPanel === activePanel) return;
  const previousPanel = activePanel;
  activePanel = nextPanel;
  if (previousPanel) cancelPanelAnimations(previousPanel);
  cancelPanelAnimations(nextPanel);

  if (typeof nextPanel.animate !== "function") {
    if (previousPanel) previousPanel.hidden = true;
    nextPanel.hidden = false;
    nextPanel.classList.remove("is-transitioning");
    return;
  }

  if (previousPanel) {
    previousPanel.classList.add("is-transitioning");
    previousPanel.animate(
      [
        { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)", filter: "blur(0px)" },
        { opacity: 0, transform: "translate3d(0, -18px, 0) scale(.99)", filter: "blur(5px)" },
      ],
      { duration: 360, easing: "cubic-bezier(.4, 0, .8, .2)", fill: "forwards" },
    ).onfinish = () => {
      if (activePanel !== previousPanel) {
        previousPanel.hidden = true;
        previousPanel.classList.remove("is-transitioning");
      }
    };
  }

  nextPanel.hidden = false;
  nextPanel.classList.add("is-transitioning");
  nextPanel.animate(
    [
      { opacity: 0, transform: "translate3d(0, 34px, 0) scale(.985)", filter: "blur(6px)" },
      { opacity: 1, transform: "translate3d(0, -2px, 0) scale(1.002)", filter: "blur(0px)", offset: .82 },
      { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)", filter: "blur(0px)" },
    ],
    { duration: 900, easing: "cubic-bezier(.22, 1, .36, 1)" },
  ).onfinish = () => nextPanel.classList.remove("is-transitioning");
  animatePanelElements(nextPanel);
}

function cancelPanelAnimations(panel) {
  [panel, ...panel.querySelectorAll("*")].forEach((element) => {
    element.getAnimations().forEach((animation) => animation.cancel());
  });
}

const siteNav = document.querySelector(".site-nav");
const navIndicator = document.querySelector("#nav-indicator");
let navGlideTimer = 0;

function positionNavIndicator(animate = false) {
  if (!siteNav || !navIndicator) return;
  const activeTab = siteNav.querySelector(".nav-tab.is-active");
  if (!activeTab) return;
  const next = {
    left: `${activeTab.offsetLeft}px`,
    top: `${activeTab.offsetTop}px`,
    width: `${activeTab.offsetWidth}px`,
    height: `${activeTab.offsetHeight}px`,
  };
  Object.assign(navIndicator.style, {
    left: next.left,
    top: next.top,
    width: next.width,
    height: next.height,
  });
  if (animate && siteNav.classList.contains("has-mounted")) {
    siteNav.classList.remove("is-gliding");
    void navIndicator.offsetWidth;
    siteNav.classList.add("is-gliding");
    window.clearTimeout(navGlideTimer);
    navGlideTimer = window.setTimeout(() => siteNav.classList.remove("is-gliding"), 700);
  }
}

function bounceNavButton(tab) {
  if (reducedMotion.matches || typeof tab.animate !== "function") return;
  tab.getAnimations().forEach((animation) => animation.cancel());
  tab.animate(
    [
      { transform: "scale(1)", offset: 0 },
      { transform: "scale(.94)", offset: .28 },
      { transform: "scale(1.055)", offset: .58 },
      { transform: "scale(.99)", offset: .78 },
      { transform: "scale(1)", offset: 1 },
    ],
    { duration: 440, easing: "cubic-bezier(.2,.8,.2,1)" },
  );
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => {
    bounceNavButton(tab);
    showPanel(tab.dataset.tab);
  });
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (index + direction + tabs.length) % tabs.length;
    showPanel(tabs[nextIndex].dataset.tab, true);
  });
});

showPanel("home");
positionNavIndicator();
requestAnimationFrame(() => siteNav?.classList.add("has-mounted"));
window.addEventListener("resize", positionNavIndicator);
document.fonts?.ready.then(positionNavIndicator);

const profile = document.querySelector(".profile");
const discordId = profile?.dataset.discordId;
const displayName = document.querySelector("#discord-display-name");
const username = document.querySelector("#discord-username");
const statusLabel = document.querySelector("#discord-status");
const statusBadge = document.querySelector("#discord-status-badge");
const avatarImage = document.querySelector("#discord-avatar");
const avatarPlaceholder = document.querySelector("#avatar-placeholder");
const spotifyTrackCard = document.querySelector("#spotify-track");
const spotifyTrackCover = document.querySelector("#spotify-track-cover");
const spotifyTrackTitle = document.querySelector("#spotify-track-title");
const spotifyTrackArtist = document.querySelector("#spotify-track-artist");
const spotifyTrackTimeline = document.querySelector("#spotify-track-timeline");
const spotifyTrackProgress = document.querySelector("#spotify-track-progress");
const spotifyTrackProgressFill = document.querySelector("#spotify-track-progress-fill");
const spotifyTrackElapsed = document.querySelector("#spotify-track-elapsed");
const spotifyTrackDuration = document.querySelector("#spotify-track-duration");
const localTime = document.querySelector("#local-time");
const localTimezone = document.querySelector("#local-timezone");
const presenceNote = document.querySelector("#presence-note");
const presenceNoteMessage = document.querySelector("#presence-note-message");

const statusNames = { online: "Online", idle: "Idle", dnd: "Do Not Disturb", offline: "Offline" };
const bestFriendGroup = document.querySelector("#best-friend-group");
const regularFriendGroup = document.querySelector("#regular-friend-group");
const bestFriendList = document.querySelector("#best-friend-list");
const bestFriendCount = document.querySelector("#best-friend-count");
const friendList = document.querySelector("#friend-list");
const friendCount = document.querySelector("#friend-count");
const navFriendCount = document.querySelector("#nav-friend-count");
const friendEntries = Array.isArray(window.PROFILE_FRIENDS) ? window.PROFILE_FRIENDS : [];
const friendCardsById = new Map();
const friendUserCache = new Map();
const friendAppliedKeys = new Map();
const friendPending = new Map();
const friendTimers = new Map();
let latestDiscordUser = null;
let appliedPresenceKey = null;
let pendingPresence = null;
let pendingPresenceTimer = 0;
let appliedSpotifyTrackKey = "";
let activeSpotifyTrack = null;

function formatTrackTime(milliseconds) {
  const totalSeconds = Math.floor(milliseconds / 1000);
  return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, "0")}`;
}

function updateSpotifyTimeline() {
  if (!activeSpotifyTrack) return;
  const start = Number(activeSpotifyTrack.timestamps?.start);
  const end = Number(activeSpotifyTrack.timestamps?.end);
  const duration = end - start;
  if (!Number.isFinite(start) || !Number.isFinite(end) || duration <= 0) {
    spotifyTrackTimeline.hidden = true;
    return;
  }

  const elapsed = Math.max(0, Math.min(duration, Date.now() - start));
  const progress = (elapsed / duration) * 100;
  spotifyTrackTimeline.hidden = false;
  spotifyTrackProgressFill.style.width = `${progress}%`;
  spotifyTrackProgress.setAttribute("aria-valuenow", String(Math.round(progress)));
  spotifyTrackElapsed.textContent = formatTrackTime(elapsed);
  spotifyTrackElapsed.dateTime = `PT${Math.floor(elapsed / 1000)}S`;
  spotifyTrackDuration.textContent = formatTrackTime(duration);
  spotifyTrackDuration.dateTime = `PT${Math.floor(duration / 1000)}S`;
}

window.setInterval(updateSpotifyTimeline, 1000);

function updateLocalClock() {
  if (!localTime || !localTimezone) return;
  const now = new Date();
  localTime.textContent = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(now);
  localTime.dateTime = now.toISOString();
  localTimezone.textContent = new Intl.DateTimeFormat(undefined, {
    timeZoneName: "short",
  }).formatToParts(now).find((part) => part.type === "timeZoneName")?.value || "";
  localTime.title = `Your local time · ${Intl.DateTimeFormat().resolvedOptions().timeZone}`;
}

updateLocalClock();
window.setInterval(updateLocalClock, 30_000);

function updateSpotifyTrack(presence) {
  const track = presence?.listening_to_spotify ? presence.spotify : null;
  if (!track?.song) {
    spotifyTrackCard.hidden = true;
    appliedSpotifyTrackKey = "";
    activeSpotifyTrack = null;
    return;
  }

  activeSpotifyTrack = track;
  const key = [track.track_id || "", track.song || "", track.artist || "", track.album_art_url || ""].join("|");
  if (key === appliedSpotifyTrackKey) {
    updateSpotifyTimeline();
    return;
  }
  appliedSpotifyTrackKey = key;
  spotifyTrackTitle.textContent = track.song || "N/A";
  spotifyTrackArtist.textContent = track.artist || "N/A";

  if (track.album_art_url) {
    spotifyTrackCover.src = track.album_art_url;
    spotifyTrackCover.alt = `${track.song} album cover`;
    spotifyTrackCover.hidden = false;
  } else {
    spotifyTrackCover.removeAttribute("src");
    spotifyTrackCover.alt = "";
    spotifyTrackCover.hidden = true;
  }

  spotifyTrackCard.hidden = false;
  updateSpotifyTimeline();
  if (!reducedMotion.matches && typeof spotifyTrackCard.animate === "function") {
    spotifyTrackCard.getAnimations().forEach((animation) => animation.cancel());
    spotifyTrackCard.animate(
      [
        { opacity: .35, transform: "translate3d(0, 12px, 0) scale(.985)", filter: "blur(4px)" },
        { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)", filter: "blur(0px)" },
      ],
      { duration: 720, easing: "cubic-bezier(.16, 1, .3, 1)" },
    );
  }
}

function validDiscordId(value) {
  return /^\d{17,20}$/.test(String(value || "").trim());
}

function syncFriendMeta(card) {
  const fields = [card.discordName, card.username, card.status]
    .filter((field) => !field.hidden && field.textContent.trim());
  card.meta.replaceChildren();
  fields.forEach((field, index) => {
    if (index) card.meta.append(document.createTextNode(" · "));
    card.meta.append(field);
  });
}

function createFriendCard(entry) {
  const discordId = String(entry.discordId || "").trim();
  const item = document.createElement("li");
  const avatarWrap = document.createElement("div");
  avatarWrap.className = "friend-avatar-wrap";
  const avatar = document.createElement("span");
  avatar.className = "friend-avatar";
  const fallback = document.createElement("span");
  fallback.textContent = (entry.nickname?.trim() || "Friend").charAt(0).toUpperCase();
  const image = document.createElement("img");
  image.alt = "";
  image.hidden = true;
  if (entry.avatarUrl) {
    image.onload = () => { image.hidden = false; fallback.hidden = true; };
    image.onerror = () => { image.hidden = true; fallback.hidden = false; };
    image.src = entry.avatarUrl;
    image.alt = `${entry.nickname?.trim() || "Friend"} avatar`;
  }
  avatar.append(fallback, image);
  const decoration = document.createElement("img");
  decoration.className = "friend-decoration";
  decoration.alt = "";
  decoration.setAttribute("aria-hidden", "true");
  if (entry.decorationUrl) decoration.src = entry.decorationUrl;
  const dot = document.createElement("span");
  dot.className = "friend-presence";
  dot.dataset.status = "offline";
  dot.title = "Discord status unavailable";
  dot.hidden = !validDiscordId(discordId);
  avatarWrap.append(avatar, decoration, dot);

  const copy = document.createElement("span");
  copy.className = "friend-copy";
  const nickname = document.createElement("strong");
  nickname.textContent = entry.nickname?.trim() || entry.discordName?.trim() || "N/A";
  const meta = document.createElement("span");
  meta.className = "friend-meta";
  const discordName = document.createElement("span");
  discordName.className = "friend-discord-name";
  discordName.textContent = entry.discordName?.trim() || "";
  discordName.hidden = !discordName.textContent;
  const username = document.createElement("span");
  username.className = "friend-username";
  const configuredUsername = entry.username?.trim() || "";
  username.textContent = configuredUsername && !configuredUsername.startsWith("@") ? `@${configuredUsername}` : configuredUsername;
  username.hidden = !username.textContent;
  const status = document.createElement("span");
  status.className = "friend-meta-status";
  status.textContent = "";
  status.hidden = true;
  const description = document.createElement("span");
  description.className = "friend-description";
  description.textContent = entry.description?.trim() || "";
  description.hidden = !description.textContent;
  const unavailable = document.createElement("span");
  unavailable.className = "friend-unavailable";
  unavailable.hidden = true;
  unavailable.append("Discord details unavailable. They may need to join ");
  const lanyardLink = document.createElement("a");
  lanyardLink.href = "https://discord.gg/lanyard";
  lanyardLink.target = "_blank";
  lanyardLink.rel = "noreferrer";
  lanyardLink.textContent = "Lanyard";
  unavailable.append(lanyardLink, ".");
  copy.append(nickname, meta, description, unavailable);
  syncFriendMeta({ meta, discordName, username, status });

  const open = document.createElement("a");
  open.className = "friend-open";
  open.href = `https://discord.com/users/${discordId}`;
  open.target = "_blank";
  open.rel = "noreferrer";
  open.setAttribute("aria-label", "Open Discord profile");
  open.innerHTML = "<svg viewBox='0 0 24 24' aria-hidden='true'><path d='M8 16 17 7M8 7h9v9'/></svg>";
  open.hidden = !validDiscordId(discordId);
  item.append(avatarWrap, copy, open);

  return { item, entry, discordId, image, fallback, dot, nickname, meta, discordName, username, status, description, unavailable };
}

function buildFriendList() {
  if (!friendList || !bestFriendList) return;
  if (bestFriendGroup) bestFriendGroup.hidden = false;
  if (regularFriendGroup) regularFriendGroup.hidden = true;
  bestFriendList.replaceChildren();
  friendList.replaceChildren();
  const records = friendEntries.map(createFriendCard);
  records.forEach((record) => {
    const targetList = record.entry.bestFriend ? bestFriendList : friendList;
    targetList.append(record.item);
    if (validDiscordId(record.discordId)) {
      setFriendAvatar(record, {}, record.discordId);
      const cards = friendCardsById.get(record.discordId) || [];
      cards.push(record);
      friendCardsById.set(record.discordId, cards);
    }
  });
  const bestTotal = records.filter((record) => record.entry.bestFriend).length;
  const friendTotal = records.length - bestTotal;
  if (bestFriendGroup) bestFriendGroup.hidden = bestTotal === 0;
  if (regularFriendGroup) regularFriendGroup.hidden = friendTotal === 0;
  if (bestFriendCount) bestFriendCount.textContent = String(bestTotal);
  if (friendCount) friendCount.textContent = String(friendTotal);
  if (navFriendCount) navFriendCount.textContent = String(records.length);
  records.filter((record) => validDiscordId(record.discordId)).forEach(loadFriendPresence);
}

function setFriendAvatar(card, user, discordId) {
  let url;
  if (user.avatar) {
    const extension = user.avatar.startsWith("a_") ? "gif" : "png";
    url = `https://cdn.discordapp.com/avatars/${discordId}/${user.avatar}.${extension}?size=128`;
  } else {
    const defaultAvatar = Number((BigInt(discordId) >> 22n) % 6n);
    url = `https://cdn.discordapp.com/embed/avatars/${defaultAvatar}.png`;
  }
  if (card.image.dataset.source === url) return;
  card.image.dataset.source = url;
  card.image.onload = () => { card.image.hidden = false; card.fallback.hidden = true; };
  card.image.onerror = () => { card.image.hidden = true; card.fallback.hidden = false; };
  card.image.src = url;
  card.image.alt = `${user.global_name || user.display_name || user.username || "Discord"} avatar`;
}

function paintFriendPresence(discordId, presence, animate = false) {
  const user = presence.discord_user;
  const display = user.global_name || user.display_name || user.username || "N/A";
  const status = Object.hasOwn(statusNames, presence.discord_status) ? presence.discord_status : "offline";
  for (const card of friendCardsById.get(discordId) || []) {
    card.nickname.textContent = card.entry.nickname?.trim() || display;
    card.discordName.textContent = display;
    card.discordName.hidden = false;
    card.username.textContent = user.username ? `@${user.username}` : "@N/A";
    card.username.hidden = !user.username;
    card.status.textContent = statusNames[status];
    card.status.hidden = false;
    card.dot.dataset.status = status;
    card.dot.title = `Discord status: ${statusNames[status]}`;
    card.description.textContent = card.entry.description?.trim() || "N/A";
    card.description.hidden = !card.description.textContent;
    card.unavailable.hidden = true;
    setFriendAvatar(card, user, discordId);
    syncFriendMeta(card);
    if (animate && !reducedMotion.matches && typeof card.item.animate === "function") {
      card.item.animate(
        [{ opacity: .35, transform: "translateY(12px) scale(.99)" }, { opacity: 1, transform: "translateY(0) scale(1)" }],
        { duration: 620, easing: "cubic-bezier(.16, 1, .3, 1)" },
      );
    }
  }
}

function receiveFriendPresence(discordId, presence) {
  if (!presence?.discord_user || !friendCardsById.has(discordId)) return false;
  const user = { ...friendUserCache.get(discordId), ...presence.discord_user };
  friendUserCache.set(discordId, user);
  const status = Object.hasOwn(statusNames, presence.discord_status) ? presence.discord_status : "offline";
  const next = { discord_user: user, discord_status: status };
  next.key = [user.global_name || user.display_name || "", user.username || "", user.avatar || "", status].join("|");

  if (next.key === friendAppliedKeys.get(discordId)) {
    window.clearTimeout(friendTimers.get(discordId));
    friendPending.delete(discordId);
    return true;
  }
  if (next.key === friendPending.get(discordId)?.key) return true;

  window.clearTimeout(friendTimers.get(discordId));
  if (!friendAppliedKeys.has(discordId)) {
    friendAppliedKeys.set(discordId, next.key);
    paintFriendPresence(discordId, next);
    return true;
  }

  friendPending.set(discordId, next);
  friendTimers.set(discordId, window.setTimeout(() => {
    const update = friendPending.get(discordId);
    if (!update) return;
    friendPending.delete(discordId);
    friendAppliedKeys.set(discordId, update.key);
    paintFriendPresence(discordId, update, true);
  }, 2000));
  return true;
}

async function loadFriendPresence(card) {
  try {
    const response = await fetch(`https://api.lanyard.rest/v1/users/${card.discordId}`, { cache: "no-store" });
    if (!response.ok) throw new Error("presence unavailable");
    const result = await response.json();
    if (!result.success || !receiveFriendPresence(card.discordId, result.data)) throw new Error("presence unavailable");
  } catch {
    for (const friend of friendCardsById.get(card.discordId) || []) {
      friend.discordName.textContent = "Unavailable";
      friend.discordName.hidden = false;
      friend.status.textContent = "";
      friend.status.hidden = true;
      syncFriendMeta(friend);
      friend.unavailable.hidden = false;
    }
  }
}

function animatePanelElements(panel) {
  if (!panel) return;
  const elements = panel.classList.contains("friends-panel")
    ? [...panel.querySelectorAll(".panel-kicker, .friend-list > li")]
    : [...panel.children];

  elements.filter(Boolean).forEach((element, index) => {
    const entrance = element.animate(
      [
        { opacity: 0, transform: "translate3d(0, 24px, 0) scale(.99)", filter: "blur(4px)" },
        { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)", filter: "blur(0px)" },
      ],
      { duration: 780, delay: Math.min(index * 105, 420), easing: "cubic-bezier(.16, 1, .3, 1)", fill: "both" },
    );
    entrance.onfinish = () => entrance.cancel();
  });
}

buildFriendList();

function setPresenceUnavailable(message) {
  statusLabel.textContent = "Unavailable";
  statusBadge.dataset.status = "offline";
  statusBadge.title = "Discord status unavailable";
  if (validDiscordId(discordId)) setAvatar({});
  presenceNote.hidden = false;
  presenceNoteMessage.textContent = message;
}

function setAvatar(user) {
  let url;
  if (user.avatar) {
    const extension = user.avatar.startsWith("a_") ? "gif" : "png";
    url = `https://cdn.discordapp.com/avatars/${discordId}/${user.avatar}.${extension}?size=256`;
  } else {
    const defaultAvatar = Number((BigInt(discordId) >> 22n) % 6n);
    url = `https://cdn.discordapp.com/embed/avatars/${defaultAvatar}.png`;
  }
  if (avatarImage.dataset.source === url) return;

  avatarImage.dataset.source = url;
  avatarImage.onload = () => {
    avatarImage.hidden = false;
    avatarPlaceholder.hidden = true;
  };
  avatarImage.onerror = () => {
    avatarImage.hidden = true;
    avatarPlaceholder.hidden = false;
  };
  avatarImage.src = url;
  avatarImage.alt = `${user.global_name || user.display_name || user.username || "Discord"} avatar`;
}

function paintPresence(presence) {
  const { user, status } = presence;
  displayName.textContent = user.global_name || user.display_name || user.username || "N/A";
  username.textContent = user.username ? `@${user.username}` : "@N/A";
  statusLabel.textContent = statusNames[status];
  statusBadge.dataset.status = status;
  statusBadge.title = `Discord status: ${statusNames[status]}`;
  presenceNote.hidden = true;
  setAvatar(user);
}

async function animatePresenceChange(presence) {
  if (reducedMotion.matches || typeof statusBadge.animate !== "function") {
    paintPresence(presence);
    return;
  }

  statusBadge.getAnimations().forEach((animation) => animation.cancel());
  const falling = statusBadge.animate(
    [{ transform: "translateY(0) scale(1)", opacity: 1 }, { transform: "translateY(10px) scale(.72)", opacity: .48 }],
    { duration: 320, easing: "cubic-bezier(.45, 0, .8, .25)", fill: "forwards" },
  );

  try {
    await falling.finished;
  } catch {
    return;
  }

  statusBadge.style.transform = "translateY(10px) scale(.72)";
  statusBadge.style.opacity = ".48";
  falling.cancel();
  paintPresence(presence);

  const rising = statusBadge.animate(
    [
      { transform: "translateY(10px) scale(.72)", opacity: .48, offset: 0 },
      { transform: "translateY(-4px) scale(1.12)", opacity: 1, offset: .72 },
      { transform: "translateY(0) scale(1)", opacity: 1, offset: 1 },
    ],
    { duration: 720, easing: "cubic-bezier(.18, .89, .32, 1.18)", fill: "forwards" },
  );
  rising.onfinish = () => {
    statusBadge.style.transform = "";
    statusBadge.style.opacity = "";
    rising.cancel();
  };
}

function receivePresence(presence) {
  if (!presence?.discord_user) return false;
  updateSpotifyTrack(presence);
  window.updateSpotifyCanvas?.(presence);
  const user = { ...latestDiscordUser, ...presence.discord_user };
  latestDiscordUser = user;
  const status = Object.hasOwn(statusNames, presence.discord_status) ? presence.discord_status : "offline";
  const next = { user, status };
  next.key = [user.id || discordId, user.global_name || user.display_name || "", user.username || "", user.avatar || "", status].join("|");

  if (next.key === appliedPresenceKey) {
    window.clearTimeout(pendingPresenceTimer);
    pendingPresence = null;
    return true;
  }
  if (next.key === pendingPresence?.key) return true;

  window.clearTimeout(pendingPresenceTimer);
  pendingPresence = next;

  if (appliedPresenceKey === null) {
    appliedPresenceKey = next.key;
    pendingPresence = null;
    paintPresence(next);
    return true;
  }

  pendingPresenceTimer = window.setTimeout(() => {
    const update = pendingPresence;
    if (!update) return;
    pendingPresence = null;
    appliedPresenceKey = update.key;
    animatePresenceChange(update);
  }, 2000);
  return true;
}

async function loadPresence() {
  try {
    const response = await fetch(`https://api.lanyard.rest/v1/users/${discordId}`, { cache: "no-store" });
    if (!response.ok) {
      setPresenceUnavailable(response.status === 404 ? "Join the " : "Live status is unavailable. You can join the ");
      return;
    }

    const result = await response.json();
    if (!result.success || !receivePresence(result.data)) setPresenceUnavailable("Join the ");
  } catch {
    setPresenceUnavailable("Live status is unavailable. You can join the ");
  }
}

const monitoredDiscordIds = [...new Set([discordId, ...friendCardsById.keys()].filter(validDiscordId))];

function dispatchPresence(discordUserId, presence) {
  const resolvedId = String(presence?.discord_user?.id || discordUserId || "");
  if (resolvedId === discordId) receivePresence(presence);
  else receiveFriendPresence(resolvedId, presence);
}

function connectPresenceSocket() {
  let socket;
  let heartbeat;
  let reconnect;
  let stopped = false;

  const connect = () => {
    socket = new WebSocket("wss://api.lanyard.rest/socket");
    socket.addEventListener("message", (event) => {
      let packet;
      try { packet = JSON.parse(event.data); } catch { return; }

      if (packet.op === 1 && packet.d?.heartbeat_interval) {
        clearInterval(heartbeat);
        heartbeat = window.setInterval(() => {
          if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ op: 3 }));
        }, packet.d.heartbeat_interval);
        socket.send(JSON.stringify({ op: 2, d: { subscribe_to_ids: monitoredDiscordIds } }));
      }

      if (packet.t === "INIT_STATE") {
        if (packet.d?.discord_user) {
          dispatchPresence(packet.d.discord_user.id, packet.d);
        } else {
          Object.entries(packet.d || {}).forEach(([userId, presence]) => dispatchPresence(userId, presence));
        }
      } else if (packet.t === "PRESENCE_UPDATE") {
        dispatchPresence(packet.d?.discord_user?.id, packet.d);
      }
    });

    socket.addEventListener("close", () => {
      clearInterval(heartbeat);
      if (!stopped) reconnect = window.setTimeout(connect, 5000);
    }, { once: true });
    socket.addEventListener("error", () => socket.close(), { once: true });
  };

  connect();
  window.addEventListener("pagehide", () => {
    stopped = true;
    clearInterval(heartbeat);
    clearTimeout(reconnect);
    socket?.close();
  }, { once: true });
}

if (discordId && /^\d+$/.test(discordId)) {
  loadPresence();
  if (monitoredDiscordIds.length) connectPresenceSocket();
}

