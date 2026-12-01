# MP7 Community Harbor

Unofficial fan-made community hub for the Mario Party 7 recomp project.

## Current release: fan-site preview + social community foundation

This repository contains a static HTML/CSS/JavaScript website. Board, mod, and minigame showcases remain illustrative entries, not real downloadable uploads.

The site has two distinct destinations:
- `harbor.html` is the Community Harbor social plaza: a feed, friends, player search, achievements, and a report desk for trusted moderators.
- `profile.html` is My Account: a standalone player card with the member's profile details and trophy room.

Members can publish posts and comments immediately. Reports, rather than every new post, create a private moderator review task. The owner can appoint trusted moderator accounts; only the owner can ban or unban members.

Members can personalize their player card with a profile picture and wide background image. The profile images are public because they appear on public player cards. The upload pipeline accepts PNG, JPEG, or WebP source images, converts them to WebP in the browser, and stores them in a public Supabase Storage bucket with uploads/deletes restricted to each member's own account folder.

This remains a controlled test, not a public launch. Have a trusted adult review the provider's current age requirements and terms, privacy notice, moderation coverage, and account-deletion process before enabling broader registration.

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

Before public registration, the site operator must finalize the privacy notice, confirm provider age requirements and terms, establish an account-deletion/contact process, configure reliable email delivery, and arrange moderation/report coverage. A trusted adult should review those requirements before public access is enabled. Public posts and comments appear immediately; only reported items enter the moderation queue. Board/package publishing is not implemented yet and must be reviewed before it is enabled.

## Safety and project status

- Do not upload ROMs, game executables, copyrighted game assets, malware, or content you do not have permission to redistribute.
- Uploaded packages should be restricted to approved formats and size limits, scanned and validated server-side, and reviewed before publication.
- This site is unofficial and is not affiliated with, endorsed by, or sponsored by Nintendo.
- Account, social, custom profile media, and moderation features require Supabase configuration and all four SQL setup files.
- The Board Maker, online multiplayer, mod repository, real minigame downloads, publishing, and live discussions are roadmap concepts, not implemented services.

## Display typography

The site self-hosts **Mario Party Hudson** at `assets/fonts/Mario-Party-Hudson-Font.ttf`, supplied by the site owner. The `@font-face` rule loads that local TTF directly. DaFont lists the font under Danny Kidd as 100% Free; source listing: https://www.dafont.com/mario-party-hudson.font. The file has no separate license document in the supplied ZIP, so use it only within the terms set by its font author and confirm permission before commercial distribution. This is a fan-made typeface, not an official Nintendo font package. Paragraph and interface copy use Nunito for readability.


## Social plaza and player cards

The Miiverse-inspired social area lives at `harbor.html`; the separate My Account player card lives at `profile.html`. The social plaza includes a feed, player search, follows, friend requests, comments, Yeah reactions, achievements, and an owner/moderator report desk. There are no private messages or image attachments on posts.

Posts and comments publish immediately. Members can report a post, comment, or profile; reports appear in the private moderation desk. Moderators can inspect reported content, hide a post or comment, and resolve/dismiss a report. An owner can appoint trusted moderators in Supabase; only the owner can ban/unban accounts.

Player cards support a custom profile picture and background. These images are publicly viewable, so members should only upload images they are comfortable displaying publicly and that they have permission to use. The browser converts allowed PNG, JPEG, or WebP images to WebP before upload. The Storage bucket is public for display, while upload/delete policies restrict each user to their own folder.

## Supabase social upgrade and roles

After `supabase/schema.sql`, `supabase/social-schema.sql`, and `supabase/owner-moderation.sql` have all succeeded, run `supabase/community-upgrade.sql`. This last migration adds avatar/background URL columns, the profile-media bucket and account-scoped upload policies, instant post/comment publishing policies, moderator roles, and report queue protections.

See [docs/OWNER-MODERATION-SETUP.md](docs/OWNER-MODERATION-SETUP.md) for the owner and moderator setup. The browser cannot assign roles. Only the owner can appoint moderators or ban/unban members. Harbor bans block social write actions but do not delete accounts or block Supabase sign-in.

Do not open registration broadly until a trusted adult has reviewed the providers' age requirements and terms, the privacy notice, moderation coverage, and account deletion/appeal procedures.