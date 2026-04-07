import { useState, useEffect, useCallback } from "react";
import {
  loadPosts,
  loadVotes,
  addPost,
  ratePost,
  getSlopScore,
  getGlobalSlopIndex,
  CATEGORIES,
  SORT_OPTIONS,
} from "./store";
import "./App.css";

function getScoreColor(score) {
  if (score >= 4) return "#ff0033";
  if (score >= 3) return "#ff6600";
  if (score >= 2) return "#ffff00";
  return "#39ff14";
}

function getIndexColor(idx) {
  if (idx >= 80) return "#ff0033";
  if (idx >= 60) return "#ff6600";
  if (idx >= 40) return "#ffff00";
  return "#39ff14";
}

function getVerdict(idx) {
  if (idx >= 85) return "THE SLOP SINGULARITY HAS ARRIVED";
  if (idx >= 70) return "DROWNING IN SLOP — SEND HELP";
  if (idx >= 55) return "SLOP LEVELS CRITICAL";
  if (idx >= 40) return "SLOPPY BUT SURVIVABLE";
  return "PRE-SLOP ERA (ENJOY IT WHILE IT LASTS)";
}

function timeAgo(ts) {
  const d = new Date(ts);
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function isImageUrl(url) {
  if (!url) return false;
  return /\.(jpg|jpeg|png|gif|webp|svg|bmp|avif)(\?.*)?$/i.test(url);
}

function SlopBuckets({ postId, hasVoted, onRate }) {
  const [hover, setHover] = useState(0);

  return (
    <div className="slop-buckets">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          className={`slop-bucket${n <= hover && !hasVoted ? " filled" : ""}${hasVoted ? " voted" : ""}`}
          onMouseEnter={() => !hasVoted && setHover(n)}
          onMouseLeave={() => !hasVoted && setHover(0)}
          onClick={() => !hasVoted && onRate(postId, n)}
          title={hasVoted ? "Already voted" : `Rate ${n}/5 slop`}
        >
          🪣
        </button>
      ))}
    </div>
  );
}

function SlopCard({ post, votes, onRate }) {
  const score = getSlopScore(post.ratings);
  const hasVoted = !!votes[post.id];
  const scoreColor = getScoreColor(score);
  const hasImage = post.imageUrl && isImageUrl(post.imageUrl);
  const hasLink = post.linkUrl && post.linkUrl.trim();

  return (
    <div className="slop-card">
      <div className="slop-card-body">
        <div className="slop-card-header">
          <span className={`slop-card-category cat-${post.category}`}>
            {post.category}
          </span>
          <span className="slop-card-title">
            {hasLink ? (
              <a
                href={post.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="slop-card-link"
              >
                {post.title} &#8599;
              </a>
            ) : (
              post.title
            )}
          </span>
        </div>
        <div className="slop-card-desc">{post.description}</div>
        {hasImage && (
          <div className="slop-card-image-wrap">
            <img
              src={post.imageUrl}
              alt={post.title}
              className="slop-card-image"
              loading="lazy"
            />
          </div>
        )}
        {post.imageUrl && !hasImage && (
          <div className="slop-card-image-wrap">
            <a
              href={post.imageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="slop-card-image-link"
            >
              &#128247; View Image
            </a>
          </div>
        )}
        <div className="slop-card-meta">
          <span className="slop-card-meta-user">{post.submittedBy}</span>
          <span>{timeAgo(post.createdAt)}</span>
          <span>{post.ratings.length} votes</span>
          {hasLink && (
            <a
              href={post.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="slop-card-meta-link"
            >
              &#128279; source
            </a>
          )}
        </div>
      </div>
      <div className="vote-panel">
        <div className="vote-score" style={{ color: scoreColor }}>
          {score > 0 ? score.toFixed(1) : "—"}
        </div>
        <div className="vote-label">SLOP SCORE</div>
        <div className="vote-count">{post.ratings.length} ratings</div>
        <SlopBuckets postId={post.id} hasVoted={hasVoted} onRate={onRate} />
        {hasVoted && <div className="voted-badge">VOTED</div>}
      </div>
    </div>
  );
}

function SubmitModal({ onClose, onSubmit, submitting }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("TEXT");
  const [imageUrl, setImageUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [submittedBy, setSubmittedBy] = useState(
    () => localStorage.getItem("slopocalypse_username") || ""
  );

  const canSubmit = title.trim() && description.trim() && submittedBy.trim() && !submitting;

  const handleSubmit = () => {
    if (!canSubmit) return;
    localStorage.setItem("slopocalypse_username", submittedBy.trim());
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      category,
      imageUrl: imageUrl.trim(),
      linkUrl: linkUrl.trim(),
      submittedBy: submittedBy.trim(),
    });
  };

  const previewImage = imageUrl && isImageUrl(imageUrl);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">SUBMIT SLOP</div>

        <div className="form-group">
          <label className="form-label">SLOP TITLE</label>
          <input
            className="form-input"
            placeholder="What is this slop?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
          />
        </div>

        <div className="form-group">
          <label className="form-label">DESCRIBE THE SLOP</label>
          <textarea
            className="form-textarea"
            placeholder="Tell us about this magnificent slop... where did you find it? Why is it sloppy?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={800}
          />
        </div>

        <div className="form-group">
          <label className="form-label">LINK URL (OPTIONAL)</label>
          <input
            className="form-input"
            placeholder="https://example.com/the-slop-in-question"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">IMAGE URL (OPTIONAL)</label>
          <input
            className="form-input"
            placeholder="https://example.com/screenshot-of-slop.jpg"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
          {previewImage && (
            <div className="form-image-preview">
              <img src={imageUrl} alt="Preview" />
            </div>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">CATEGORY</label>
            <select
              className="form-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.filter((c) => c !== "ALL").map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">YOUR NAME</label>
            <input
              className="form-input"
              placeholder="SlopHunter69"
              value={submittedBy}
              onChange={(e) => setSubmittedBy(e.target.value)}
              maxLength={30}
            />
          </div>
        </div>

        <div className="modal-actions">
          <button
            className="btn-submit"
            disabled={!canSubmit}
            onClick={handleSubmit}
          >
            {submitting ? "DUMPING..." : "DUMP THE SLOP"}
          </button>
          <button className="btn-cancel" onClick={onClose}>
            NEVERMIND
          </button>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [posts, setPosts] = useState([]);
  const [votes, setVotes] = useState({});
  const [filter, setFilter] = useState("ALL");
  const [sort, setSort] = useState(SORT_OPTIONS.SLOPPIEST);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const [p, v] = await Promise.all([loadPosts(), loadVotes()]);
      setPosts(p);
      setVotes(v);
    } catch (err) {
      console.error("Failed to load:", err);
    }
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, [refresh]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }, []);

  const handleSubmit = useCallback(
    async (post) => {
      setSubmitting(true);
      try {
        await addPost(post);
        await refresh();
        setShowModal(false);
        showToast("SLOP SUBMITTED SUCCESSFULLY");
      } catch (err) {
        console.error(err);
        showToast("FAILED TO DUMP SLOP");
      } finally {
        setSubmitting(false);
      }
    },
    [refresh, showToast]
  );

  const handleRate = useCallback(
    async (postId, rating) => {
      try {
        await ratePost(postId, rating);
        await refresh();
        showToast(`RATED ${rating}/5 SLOP BUCKETS`);
      } catch (err) {
        console.error(err);
        showToast("VOTE FAILED");
      }
    },
    [refresh, showToast]
  );

  const filtered = filter === "ALL" ? posts : posts.filter((p) => p.category === filter);

  const sorted = [...filtered].sort((a, b) => {
    if (sort === SORT_OPTIONS.SLOPPIEST) return getSlopScore(b.ratings) - getSlopScore(a.ratings);
    if (sort === SORT_OPTIONS.NEWEST) return new Date(b.createdAt) - new Date(a.createdAt);
    return b.ratings.length - a.ratings.length;
  });

  const globalIdx = getGlobalSlopIndex(posts);
  const idxColor = getIndexColor(globalIdx);
  const totalVotes = posts.reduce((s, p) => s + p.ratings.length, 0);

  return (
    <>
      <div className="scanlines" />

      <div className="ticker">
        <div className="ticker-inner">
          &#9762; SLOP ALERT: AI GENERATED COOKBOOK REACHES #1 ON AMAZON
          &nbsp;&bull;&nbsp; CHATGPT WRITES EULOGY FOR LIVING PERSON
          &nbsp;&bull;&nbsp; AI INFLUENCER SIGNS BRAND DEAL WITH PEPSI
          &nbsp;&bull;&nbsp; LOCAL MAN DISCOVERS HIS THERAPIST WAS A CHATBOT
          &nbsp;&bull;&nbsp; GOOGLE SEARCH NOW 40% AI SLOP BY VOLUME
          &nbsp;&bull;&nbsp; AI PASTOR BAPTIZES ROBOT IN VIRAL TIKTOK
          &nbsp;&bull;&nbsp; SUBMIT YOUR SLOP TODAY
          &nbsp;&bull;&nbsp; THIS TICKER WAS DEFINITELY NOT AI GENERATED
          &nbsp;&bull;&nbsp;
        </div>
      </div>

      <section className="hero">
        <h1 className="hero-title">
          SLOPOCALYPSE<span className="hero-dot">.WTF</span>
        </h1>
        <p className="hero-subtitle">
          The definitive showcase of AI-generated slop
        </p>
        <p className="hero-tagline">
          SUBMIT &bull; VOTE &bull; DESPAIR
        </p>
      </section>

      <section className="slop-index">
        <div className="slop-index-label">GLOBAL SLOP INDEX</div>
        <div className="slop-index-track">
          <div
            className="slop-index-fill"
            style={{ width: `${globalIdx}%` }}
          />
        </div>
        <div className="slop-index-labels">
          <span>ARTISANAL</span>
          <span>PURE SLOP</span>
        </div>
        <div className="slop-index-number" style={{ color: idxColor }}>
          {loading ? "..." : `${globalIdx}%`}
        </div>
        <div className="slop-index-verdict">{loading ? "" : getVerdict(globalIdx)}</div>
        <div className="slop-stats-row">
          <div className="slop-stat">
            <div className="slop-stat-num">{posts.length}</div>
            <div className="slop-stat-label">SLOP SUBMITTED</div>
          </div>
          <div className="slop-stat">
            <div className="slop-stat-num">{totalVotes}</div>
            <div className="slop-stat-label">VOTES CAST</div>
          </div>
          <div className="slop-stat">
            <div className="slop-stat-num">
              {posts.length > 0
                ? getSlopScore(posts.flatMap((p) => p.ratings)).toFixed(1)
                : "0"}
            </div>
            <div className="slop-stat-label">AVG SLOPPINESS</div>
          </div>
        </div>
      </section>

      <div className="controls">
        <div className="filter-group">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`pill${filter === cat ? " active" : ""}`}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="sort-group">
          {Object.values(SORT_OPTIONS).map((s) => (
            <button
              key={s}
              className={`sort-btn${sort === s ? " active" : ""}`}
              onClick={() => setSort(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="feed">
        {loading ? (
          <div className="empty-state">
            <div className="empty-state-text">LOADING SLOP...</div>
          </div>
        ) : sorted.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-text">
              No slop here yet. Be the first to dump some.
            </div>
          </div>
        ) : (
          sorted.map((post) => (
            <SlopCard
              key={post.id}
              post={post}
              votes={votes}
              onRate={handleRate}
            />
          ))
        )}
      </div>

      <button
        className="submit-toggle"
        onClick={() => setShowModal(true)}
        title="Submit Slop"
      >
        +
      </button>

      {showModal && (
        <SubmitModal
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmit}
          submitting={submitting}
        />
      )}

      {toast && <div className="toast">{toast}</div>}

      <footer className="footer">
        <div className="footer-text">
          "The slop must flow." — Nobody Important
        </div>
        <div className="footer-sub">
          SLOPOCALYPSE.WTF — BECAUSE SOMEONE HAD TO DOCUMENT THIS
        </div>
        <div className="footer-disclaimer">
          A satirical showcase of AI-generated content found in the wild.
          All submissions are user-contributed. We are not responsible for
          the existential dread this website may cause.
        </div>
      </footer>
    </>
  );
}

export default App;
