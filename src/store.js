const API = import.meta.env.VITE_API_URL || "http://localhost:3001/api";
const VOTER_KEY = "slopocalypse_voter_id";

function getVoterId() {
  let id = localStorage.getItem(VOTER_KEY);
  if (!id) {
    id = `anon-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(VOTER_KEY, id);
  }
  return id;
}

export async function loadPosts() {
  const res = await fetch(`${API}/posts`);
  if (!res.ok) throw new Error("Failed to load posts");
  return res.json();
}

export async function loadVotes() {
  const voterId = getVoterId();
  const res = await fetch(`${API}/votes/${voterId}`);
  if (!res.ok) throw new Error("Failed to load votes");
  return res.json();
}

export async function addPost(post) {
  const res = await fetch(`${API}/posts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(post),
  });
  if (!res.ok) throw new Error("Failed to create post");
  return res.json();
}

export async function ratePost(postId, rating) {
  const voterId = getVoterId();
  const res = await fetch(`${API}/posts/${postId}/vote`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rating, voterId }),
  });
  if (!res.ok) throw new Error("Failed to vote");
  return res.json();
}

export function getSlopScore(ratings) {
  if (!ratings || ratings.length === 0) return 0;
  return ratings.reduce((a, b) => a + b, 0) / ratings.length;
}

export function getGlobalSlopIndex(posts) {
  const allRatings = posts.flatMap((p) => p.ratings);
  if (allRatings.length === 0) return 0;
  const avg = allRatings.reduce((a, b) => a + b, 0) / allRatings.length;
  return Math.round((avg / 5) * 100);
}

export const CATEGORIES = ["ALL", "TEXT", "IMAGE", "VIDEO", "AUDIO", "CODE", "OTHER"];

export const SORT_OPTIONS = {
  SLOPPIEST: "SLOPPIEST",
  NEWEST: "NEWEST",
  MOST_VOTED: "MOST VOTED",
};
