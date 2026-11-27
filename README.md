# ONENESS · DTO West Team Outing 2026

Live scoreboard website for **The Oneness Cup 2026**, the DTO West team outing by Team Sambhrama ("The Celebration of DTO West").
Sunday 13 December 2026, 9:00 AM – 5:00 PM, Gold Coin Resort.

- **Before 13 Dec, 9:00 AM IST:** the welcome screen, countdown, event details with a Maps link, team cheering and the full game schedule. Scores and team lists stay hidden.
- **From 13 Dec, 9:00 AM IST:** the live leaderboard, race chart, game results, "up next" game and team member lists. It opens automatically using server time.
- **From 13 Dec, 5:00 PM IST:** a thank-you page with the final podium, fun facts and an anonymous feedback form.
- **Admin (`/admin`):** one password login. Add people to teams (bulk paste), add, edit and reorder games (each with its own points), award points, void mistakes, post an announcement banner, and download a CSV backup.

**Teams:** One Spirit (red), One Vision (blue), One Growth (green), One Impact (yellow).
**Scoring:** winner +25, runner-up +15, 3rd and 4th 0. Box cricket: winner +100, runner-up +60. Points can be changed per game in Admin → Games.

Stack: Next.js on Vercel and Supabase Postgres. Visitors read a CDN-cached endpoint that refreshes every 3 seconds, so hundreds of phones cause about one database read every few seconds. Points are an append-only log: mistakes are voided, never overwritten.

---

## Setup (about 10 minutes)

### 1. Supabase: create the database
1. Go to https://supabase.com, choose **New project**, and pick the region **Mumbai (ap-south-1)**.
2. Open **SQL Editor → New query**, paste the whole of `supabase/schema.sql` and click **Run**. You should see "Success". This also adds the 11 games from the flyer.
3. Go to **Project Settings → API** and copy:
   - **Project URL**
   - **service_role** key (on newer projects: **API Keys → Secret key**, starting `sb_secret_`). Never share it or put it in front-end code.

### 2. Vercel: deploy
1. Go to https://vercel.com, choose **Add New → Project**, and import this GitHub repo.
2. Before clicking Deploy, open **Environment Variables** and add:

   | Name | Value |
   |---|---|
   | `SUPABASE_URL` | Project URL from Supabase |
   | `SUPABASE_SERVICE_ROLE_KEY` | service_role key from Supabase |
   | `ADMIN_PASSWORD` | your admin password (6+ characters) |

3. Click **Deploy**.

### 3. Test run (the day before)
1. Open `/admin` and log in.
2. In **Settings**, tap **Open now** to see the live view. Add a few test names, score some games and check the public site on your phone.
3. When you're done, use **Reset all scores** and **Remove all people**, and set visibility back to **Auto**.

### On the day
1. **People:** pick a team, choose Men or Women, paste the names (one per line) and tap Add.
2. **After each game:** open **Score**, pick the game, tap the winner once and the runner-up twice, then tap **Award points**. For a tie, mark both teams as winners.
3. **If you make a mistake:** tap **Void** on that result, then score it again.
4. **Backup:** download a CSV from **Settings** every few games.

## Notes
- **Game #10** wasn't on the flyer. Add it from **Admin → Games** and move it into position with the arrows.
- **Supabase free tier:** projects pause after a week with no activity. Open the site or admin once a day before the event.
- **Changing content:** event details (date, venue, times) live in `lib/content.ts`. Team names and colours live in `lib/teams.ts`.
- **Running locally:** `npm install && npm run dev` runs with an in-memory demo database that already has the games. The admin password is `admin123` unless `ADMIN_PASSWORD` is set.
- **Feedback** is anonymous: no names, phones, emails or IP addresses are stored. The public sees only the joy meter, favourite games and the "want more" share. Ratings and comments are under **Admin → Feedback** and in the CSV.
