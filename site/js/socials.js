window.SOCIAL_ACCOUNTS = {
  tiktok: { handle: "gabitzu_real", profileUrl: "https://www.tiktok.com/@gabitzu_real" },
  instagram: { handle: "hypnot1c_c", profileUrl: "https://www.instagram.com/hypnot1c_c/" },
  roblox: { userId: "9494956020", profileUrl: "https://www.roblox.com/users/9494956020/profile" },
};

function socialProfileUrl(platform, account) {
  if (account.profileUrl.trim()) return account.profileUrl.trim();
  const handle = (account.handle || "").trim().replace(/^@/, "");
  if (platform === "tiktok" && handle) return `https://www.tiktok.com/@${encodeURIComponent(handle)}`;
  if (platform === "instagram" && handle) return `https://www.instagram.com/${encodeURIComponent(handle)}/`;
  const userId = (account.userId || "").trim();
  if (platform === "roblox" && /^\d+$/.test(userId)) return `https://www.roblox.com/users/${userId}/profile`;
  return "";
}

document.querySelectorAll(".social-chip[data-social]").forEach((link) => {
  const platform = link.dataset.social;
  const url = socialProfileUrl(platform, window.SOCIAL_ACCOUNTS[platform]);
  if (url) {
    link.href = url;
    link.removeAttribute("aria-disabled");
  }
});
