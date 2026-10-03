# aayushxverse.in — 90-Day Organic Traffic Plan

> **Goal:** Google sends students who are actively searching to buy a project,
> prepare viva, or download notes. Those clicks convert. Start here, stay here.

---

## Current Reality Check

| Signal | Status |
|---|---|
| Indexed pages | 14 (growing) |
| Clicks (3 months) | 1 |
| Impressions | ~74, rising since Sep 6 |
| Best page | `/resources/claude-code-complete-guide` — 62% of impressions |
| #1 ranking | "how to update claude code" |
| Critical SEO bug | ✅ Fixed — redirect errors in robots.ts |
| Star ratings schema | ✅ Fixed — goes live when you approve reviews in admin |

---

## Phase 0 — Done (Already Fixed)

- [x] `robots.ts` — added `/logout`, `/signup`, `/signout` to disallow → clears 4 GSC redirect errors
- [x] `/logout/page.tsx` — added `noindex` metadata
- [x] Project pages — `review` + `aggregateRating` JSON-LD now pulls from real DB data

**Your one remaining action from Phase 0:**
> Go to admin → approve at least 1 review per project → star ratings appear in search

---

## Phase 1 — Foundation (Week 1–2)
*Fix before you publish anything new*

### 1A. Title/Meta rewrites in admin panel (Day 1–2)

These are your highest-impression pages. Rewrite titles so they match what people click.

| Page | Current problem | Rewrite to |
|---|---|---|
| Claude Code guide | Title not click-optimized | `"Claude Code: Complete Setup, Commands & Workflow Guide (2025)"` |
| `/projects` page | Generic | `"BTech Final Year & Mini Projects with Source Code, Report & Viva Support"` |
| CareQueue project | Standard template | `"CareQueue — Clinic Appointment System: BTech Major Project with Full Source Code"` |
| Mandi Live project | Standard template | `"Mandi Live — Crop Price Tracker: BTech Major Project with Full Source Code"` |
| Each project page | Same formula | `"[Name] — [Problem it solves]: BTech [Major/Mini] Project with Source Code"` |

> Rule: keyword first, benefit second, brand last. Never the other way.

### 1B. GSC audit (Day 1)

Go to Search Console → Performance → Queries. Find every query where:
- **Position 8–20** = closest wins, just need better content
- **High impressions, 0 clicks** = title/meta problem, rewrite immediately

Write down the top 10 queries. That list IS your content calendar for the next 4 weeks.

### 1C. Sitemap cleanup (Day 2)

- **Tools page** — if still "Coming Soon", remove from `sitemap.ts` until live
- **Notes** — if notes exist, keep. If empty, remove from sitemap
- After fixing robots.ts, go to GSC → Indexing → Pages → "Redirect error" → click each of the 4 URLs → hit **"Request Indexing"**

---

## Phase 2 — Your 4 Keyword Clusters
*These are the only 4 content buckets you need*

### Cluster A — Buyer Intent (Project Pages) 🔴 Highest priority
*People who want to buy or use your projects*

Target one long-tail per project. Near-zero competition, exact buyer intent:

| Project | Target keyword |
|---|---|
| CareQueue | `clinic appointment system project source code` |
| Mandi Live | `crop price tracker btech project source code` |
| EmiWise | `emi calculator app final year project` |
| PGFinder | `pg hostel listing website project source code` |
| SplitSmart | `expense splitter app btech project` |

**How to target:** Add a 200-word section to each project page:
- What problem it solves (use the keyword naturally)
- Tech stack explained simply
- 5 viva Q&As specific to that project
- FAQ at the bottom

### Cluster B — Viva & Submission (Notes) 🔴 Highest priority
*Students searching at 11pm before submission — zero big sites dominate this*

Publish these as Notes pages:

**Week 3:** `"Top 30 Final Year Project Viva Questions with Answers"`
**Week 4:** `"SRS Format for BTech Final Year Project (Free Template)"`
**Week 5:** `"How to Explain Your BTech Project in Viva — 10 Tips"`
**Week 6:** `"DBMS Viva Questions for BTech — With Answers"`
**Week 7:** `"React.js Viva Questions — Most Asked in 2025"`
**Week 8:** `"Next.js Viva Questions — Complete List"`
**Week 9:** `"MongoDB Viva Questions with Answers"`
**Week 10:** `"Node.js Viva Questions for BTech Students"`

Each Note: 600–900 words, direct answers, no fluff intro, links to 1 relevant project.

### Cluster C — Claude Code / AI Tools (Resources) 🟡 Medium priority
*You already rank #1 here — compound it*

**Week 3:** `"Claude Code vs Cursor vs Copilot — Which is Best for Students"`
**Week 5:** `"Claude Code Free Tier — What You Actually Get"`
**Week 7:** `"How to Write a Perfect claude.md File"`
**Week 9:** `"Claude Code Commands Cheatsheet"`

Each article links back to your original Claude Code guide to strengthen the cluster.

### Cluster D — BTech Project Ideas (Blog) 🟢 Lower priority
*Broader traffic, lower conversion — publish after Cluster A & B are done*

**Week 8:** `"15 BTech Major Project Ideas with Source Code (2025)"`
**Week 10:** `"Best Full Stack Projects for BTech Final Year — Ranked"`
**Week 12:** `"AI/ML Final Year Project Ideas That Professors Love"`

---

## Phase 3 — Content Schedule
*2 pieces per week. Sustainable. Quality over speed.*

```
Monday:  1 Note or Viva page (Cluster B) — 600–900 words
Friday:  1 Resource or Blog (Cluster C or D) — 800–1200 words
```

**Per-page checklist before publishing:**
- [ ] Primary keyword in: title, H1, URL slug, first 100 words
- [ ] 2–3 secondary keywords in H2 subheadings naturally
- [ ] 2 internal links out (1 to a project page, 1 to a related note/resource)
- [ ] 1 clear CTA ("Book this project" or "Download free notes")
- [ ] FAQ section at the bottom (5 questions minimum)
- [ ] OG image set
- [ ] Meta description written (not auto-generated)

**What NOT to publish:**
- AI-generated bulk content with no original insight
- Pages targeting head terms like "final year project" (you'll lose to GeeksforGeeks)
- Anything without a specific keyword it's trying to rank for

---

## Phase 4 — Distribution (Traffic while SEO warms up)
*SEO takes 2–4 months. These bring clicks now and build backlinks.*

### Week 1–2
- **Dev.to / Hashnode** — republish your Claude Code guide with a canonical tag pointing to your site. Free backlink, referral traffic immediately.
- **Reddit** — answer real questions in r/developersIndia, r/Btechtards where your content is relevant. Helpful answer first, link only if directly relevant.

### Week 3–4
- **GitHub** — add your site link to your profile README and every relevant repo description. Takes 10 minutes, permanent backlinks.
- **Instagram/YouTube** — every new content page you publish, point your next reel/short CTA directly to that page URL (not homepage). One reel = one page.

### Week 5+
- **Quora** — answer "best btech final year project" type questions with your actual content
- **College Discord/Telegram groups** — share viva notes genuinely, not as spam
- **Ship 1 working tool** — README Generator is the best fit. Tools get shared = natural backlinks. This alone can bring 50+ backlinks if it's genuinely useful.

---

## Phase 5 — Weekly Measurement (30 min every Monday)

Open Search Console → Performance → Queries. Ask these 3 questions:

**1. What's at position 5–15?**
→ Expand that page's content, add FAQ, add more internal links. This is your fastest path to page 1.

**2. What has high impressions but low CTR?**
→ Rewrite the title and meta description. Don't publish new content — fix what's already indexed.

**3. What new queries appeared?**
→ That's your next content topic. Write it next week.

**Refresh your top 5 pages every month.** Updating existing ranked pages is faster than ranking new ones.

---

## 90-Day Milestone Targets

| Week | Target |
|---|---|
| Week 2 | 4 GSC redirect errors cleared, Claude Code guide CTR improved |
| Week 4 | 5+ approved reviews live, star ratings appearing in GSC |
| Week 6 | 3 Viva notes published and indexed, first backlink from Dev.to |
| Week 8 | Position movement on at least 2 project long-tail keywords |
| Week 10 | 30+ indexed pages, impressions >500/month |
| Week 12 | First consistent organic clicks from viva/project keywords |

---

## What NOT to Do

| ❌ Don't | Why |
|---|---|
| Target "final year project" as a keyword | GeeksforGeeks, GitHub, Wikipedia own it |
| Send Instagram traffic to homepage | Always link to the specific page matching the reel |
| Publish 5 articles in week 1, then stop | Consistency beats bursts. 2/week for 12 weeks wins |
| Buy backlinks | One penalty destroys a new domain |
| Write for keywords with no buyer intent | Traffic without conversions is vanity |
| Ignore GSC data in favor of tools | Your real query data is more valuable than Ubersuggest estimates |

---

## Your First 7 Days — Exact Actions

| Day | Action | Time |
|---|---|---|
| **Day 1** | Rewrite Claude Code guide title/description in admin | 10 min |
| **Day 1** | GSC → request re-indexing for the 4 redirect-error URLs | 5 min |
| **Day 2** | Rewrite title/meta on all 5 project pages in admin | 30 min |
| **Day 3** | Approve reviews in admin for at least 2 projects | 10 min |
| **Day 4** | Publish first Note: `"Top 25 Viva Questions for [Your Best Project]"` | 2–3 hrs |
| **Day 5** | Remove Tools from sitemap.ts if still Coming Soon | 5 min |
| **Day 6** | Cross-post Claude Code guide to Dev.to with canonical tag | 30 min |
| **Day 7** | Check GSC — what new queries appeared? Plan next week's content | 20 min |

---

## Summary

Your site's SEO foundation is clean. The technical bugs are fixed.
The only missing pieces are **content volume** and **backlinks** — both are solved by the same action: publish 2 targeted pages per week, share them where your audience already is.

Clusters B (viva) and A (project long-tails) will bring converting traffic.
Cluster C (Claude Code) will bring developer credibility and backlinks.

Stick to 2 pages/week for 12 weeks. By month 3 you'll have compounding organic impressions replacing your dependence on reels.
