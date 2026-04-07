import pg from "pg";
import dotenv from "dotenv";
dotenv.config();

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS posts (
      id            TEXT PRIMARY KEY,
      title         TEXT NOT NULL,
      description   TEXT NOT NULL,
      category      TEXT NOT NULL DEFAULT 'OTHER',
      image_url     TEXT DEFAULT '',
      link_url      TEXT DEFAULT '',
      submitted_by  TEXT NOT NULL,
      created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS votes (
      id         SERIAL PRIMARY KEY,
      post_id    TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
      voter_id   TEXT NOT NULL,
      rating     INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(post_id, voter_id)
    );

    CREATE INDEX IF NOT EXISTS idx_votes_post_id ON votes(post_id);
    CREATE INDEX IF NOT EXISTS idx_votes_voter_id ON votes(voter_id);
  `);
}

export async function seedIfEmpty() {
  const { rows } = await pool.query("SELECT COUNT(*) AS cnt FROM posts");
  if (parseInt(rows[0].cnt) > 0) return;

  const seeds = [
    {
      id: "seed-1",
      title: "LinkedIn Thought Leader Post by GPT",
      description:
        "I asked ChatGPT to write a LinkedIn post about 'hustle culture' and it produced this mass of buzzwords, emojis, and fake vulnerability. 47 people already liked it unironically.",
      category: "TEXT",
      image_url: "",
      link_url: "",
      submitted_by: "SlopWatcher42",
      ratings: [5, 4, 5, 5, 4, 3, 5, 5],
    },
    {
      id: "seed-2",
      title: "AI Generated 'Italian Grandmother' Cookbook",
      description:
        "An entire cookbook on Amazon with AI-generated recipes, AI cover art of a grandmother who has 7 fingers, and a bio about an author who doesn't exist. Currently 4.2 stars with 300+ reviews.",
      category: "IMAGE",
      image_url: "",
      link_url: "",
      submitted_by: "NonnaDontExist",
      ratings: [5, 5, 5, 4, 5, 5, 4, 5, 5, 5],
    },
    {
      id: "seed-3",
      title: "AI News Article About Event That Never Happened",
      description:
        "CNET published an AI-generated article about a financial product that contained completely fabricated information. They ran it without review. The correction was longer than the article.",
      category: "TEXT",
      image_url: "",
      link_url: "",
      submitted_by: "FactCheckThis",
      ratings: [4, 5, 3, 4, 5, 4],
    },
    {
      id: "seed-4",
      title: "AI Influencer With 2.8M Followers",
      description:
        "Aitana Lopez is a fully AI-generated Instagram influencer earning $10k/month from brand deals. She has 2.8M followers. Brands prefer her because she 'never complains or has scandals.'",
      category: "IMAGE",
      image_url: "",
      link_url: "",
      submitted_by: "NotARealPerson",
      ratings: [5, 5, 5, 5, 4, 5, 5, 5, 4, 5, 5, 5],
    },
    {
      id: "seed-5",
      title: "AI-Generated Children's Book: 'The Wise Little Squirrel'",
      description:
        "A children's book written and illustrated entirely by AI, sold on Amazon for $12.99. The squirrel has human teeth in every illustration. One page has text that says 'As an AI language model, I...' mid-sentence.",
      category: "IMAGE",
      image_url: "",
      link_url: "",
      submitted_by: "BedtimeHorrors",
      ratings: [5, 5, 5, 5, 5, 4, 5],
    },
    {
      id: "seed-6",
      title: "Spotify Playlist of AI-Generated Lo-Fi Beats",
      description:
        "An entire Spotify account with 500+ AI-generated lo-fi tracks farming streams. Each 'artist' has an AI-generated profile photo. The account earns an estimated $15k/month from micro-plays.",
      category: "AUDIO",
      image_url: "",
      link_url: "",
      submitted_by: "LoFiIsALie",
      ratings: [4, 3, 4, 4, 3, 4, 5],
    },
    {
      id: "seed-7",
      title: "AI Lawyer Cites Fake Cases in Federal Court",
      description:
        "A lawyer used ChatGPT to write a brief and submitted it to federal court. It cited six completely fabricated cases. The judge was not amused. The lawyer said he 'didn't know ChatGPT could make things up.'",
      category: "TEXT",
      image_url: "",
      link_url: "",
      submitted_by: "ObjectionYourHonor",
      ratings: [5, 5, 5, 5, 5, 5, 5, 4, 5, 5],
    },
    {
      id: "seed-8",
      title: "AI-Generated Movie Trailer for Film That Doesn't Exist",
      description:
        "A YouTube channel posts AI-generated trailers for fake movies with titles like 'SHADOW PROTOCOL: RECKONING.' They get millions of views. Comment sections are full of people asking for the release date.",
      category: "VIDEO",
      image_url: "",
      link_url: "",
      submitted_by: "TrailerTrash",
      ratings: [4, 5, 4, 5, 5, 3, 4, 5],
    },
    {
      id: "seed-9",
      title: "AI Church Sermon Goes Viral in Germany",
      description:
        "A Lutheran church in Germany held an entire service — sermon, prayers, and hymns — generated by ChatGPT and delivered by an AI avatar on screen. Over 300 people attended. Some wept.",
      category: "VIDEO",
      image_url: "",
      link_url: "",
      submitted_by: "DigitalJesus",
      ratings: [5, 5, 5, 5, 5, 5, 5, 5, 5],
    },
    {
      id: "seed-10",
      title: "AI Obituaries Published in Real Newspapers",
      description:
        "Multiple newspapers caught publishing AI-generated obituaries for real deceased people. Families discovered their loved ones' obits contained hallucinated life details and achievements that never happened.",
      category: "TEXT",
      image_url: "",
      link_url: "",
      submitted_by: "RestInPrompt",
      ratings: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
    },
    {
      id: "seed-11",
      title: "AI Slop Farm Generating 1,200 Articles/Day",
      description:
        "A single media company was found operating 49 websites pushing out 1,200+ AI-generated articles per day. Topics ranged from health advice to financial guidance. All completely fabricated. All monetized with ads.",
      category: "TEXT",
      image_url: "",
      link_url: "",
      submitted_by: "ContentMill9000",
      ratings: [5, 5, 5, 5, 4, 5, 5, 5, 5, 5, 5, 4],
    },
    {
      id: "seed-12",
      title: "Amazon Flooded With AI-Generated Travel Guides",
      description:
        "AI-generated travel guides for real cities recommend restaurants that don't exist, hiking trails that lead to cliffs, and hotels that were demolished years ago. One guide to Tokyo suggested visiting a shrine that was actually a parking garage.",
      category: "TEXT",
      image_url: "",
      link_url: "",
      submitted_by: "LostInSlop",
      ratings: [5, 4, 5, 5, 5, 4, 5, 5],
    },
  ];

  for (const s of seeds) {
    await pool.query(
      `INSERT INTO posts (id, title, description, category, image_url, link_url, submitted_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [s.id, s.title, s.description, s.category, s.image_url, s.link_url, s.submitted_by]
    );
    for (const r of s.ratings) {
      const voterId = `seed-voter-${Math.random().toString(36).slice(2, 10)}`;
      await pool.query(
        `INSERT INTO votes (post_id, voter_id, rating) VALUES ($1,$2,$3)`,
        [s.id, voterId, r]
      );
    }
  }
}

export default pool;
