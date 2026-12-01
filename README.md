# MP7 Community Harbor

Unofficial fan-made community hub for the Mario Party 7 recomp project.

## Current release: static community preview + account foundation

This repository contains a static HTML/CSS/JavaScript website. The board, mod, minigame, and discussion listings are illustrative showcase entries, not real uploads or live discussions.

The account UI supports Supabase email/password registration and profile management. A Miiverse-inspired social hub is being added with public creator profiles, preset avatars, a feed, post reactions, comments, search, follows, friend requests, and achievement showcases. Run both `supabase/schema.sql` and `supabase/social-schema.sql` in the Supabase SQL Editor before testing these features. Posts and comments enter a moderation queue and do not appear publicly until approved. This is a controlled test, not a public launch.

## Publish for free with GitHub Pages

This repository is public, so GitHub Free can host it with GitHub Pages:

1. Open **Settings** in this repository.
2. Choose **Pages** under **Code and automation**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select branch **main** and folder **/(root)**, then click **Save**.
5. GitHub will show the published address in the Pages section. The expected project-site URL is `https://totallyjustretro.github.io/mp7-community-harbor/`.

Every update pushed to `main` will be published automatically. See [GitHub's official guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Local preview

Open `index.html` in a modern browser. No build tools are required.

## Supabase account setup

See [docs/SUPABASE-AUTH-SETUP.md](docs/SUPABASE-AUTH-SETUP.md) and run [supabase/schema.sql](supabase/schema.sql) in the Supabase SQL Editor. Only a project URL and publishable browser key belong in `supabase-config.js`. Never put service-role keys, database passwords, SMTP credentials, or other secrets in this public repository.

Before public registration, the site operator must finalize the privacy notice, confirm provider age requirements and terms, establish an account-deletion/contact process, configure reliable email delivery, and arrange moderation/report coverage. A trusted adult should review those requirements before public access is enabled. Public submissions should remain private until reviewed.

## Safety and project status

- Do not upload ROMs, game executables, copyrighted game assets, malware, or content you do not have permission to redistribute.
- Uploaded packages should be restricted to approved formats and size limits, scanned and validated server-side, and reviewed before publication.
- This site is unofficial and is not affiliated with, endorsed by, or sponsored by Nintendo.
- Account, social, and owner moderation features require Supabase configuration and all three SQL setup files.
- The Board Maker, online multiplayer, mod repository, real minigame downloads, publishing, and live discussions are roadmap concepts, not implemented services.

## Display typography

The site self-hosts **Mario Party Hudson** at `assets/fonts/Mario-Party-Hudson-Font.ttf`, supplied by the site owner. The `@font-face` rule loads that local TTF directly. DaFont lists the font under Danny Kidd as 100% Free; source listing: https://www.dafont.com/mario-party-hudson.font. The file has no separate license document in the supplied ZIP, so use it only within the terms set by its font author and confirm permission before commercial distribution. This is a fan-made typeface, not an official Nintendo font package. Paragraph and interface copy use Nunito for readability.


## Social hub rollout

See `supabase/social-schema.sql` for the Miiverse-inspired social layer. The hub includes a profile page with preset avatar icons and themes, public creator search, follows, friend requests, a chronological post feed, Yeah reactions, comments, and an achievement cabinet. There are no private messages or image uploads in this first iteration. New posts and comments are held as `pending`; a moderator must review them in Supabase Table Editor and set their status to `approved` before they appear publicly. Reports are recorded for moderator review. Do not open registration broadly until a trusted adult has reviewed privacy, age/terms, moderation coverage, and account deletion procedures.


## Owner moderation and member bans

See docs/OWNER-MODERATION-SETUP.md and run supabase/owner-moderation.sql after the account and social schemas. Assign the owner role to the site's owner account manually from the Supabase SQL Editor using that account's Auth User UID. The browser cannot assign roles. Only the owner can see pending post/comment reviews and the report queue, approve/reject content, or ban/unban members. Harbor bans block social write actions but do not delete accounts or block Supabase sign-in.