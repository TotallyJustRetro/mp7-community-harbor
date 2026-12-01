# Harbor owner and moderation setup

This setup assumes `supabase/schema.sql` and `supabase/social-schema.sql` have both succeeded.

## 1. Install the owner moderation schema

Open Supabase SQL Editor and run the complete file `supabase/owner-moderation.sql`.

This creates the owner role and the ban system. It also provides the report review fields and owner permissions used by the moderation desk.

## 2. Make your own account the owner

Do this from the Supabase dashboard as the project owner:

1. Open **Authentication → Users**.
2. Find the account you personally control.
3. Copy its **User UID**, not the email address.
4. In SQL Editor, run this query after replacing the placeholder with that UUID:

~~~sql
update public.profiles
set role = 'owner'
where id = 'PASTE-YOUR-USER-UUID-HERE'::uuid;
~~~

5. Confirm the query reports `UPDATE 1`.
6. Sign out and back in, or refresh after signing in, so the website reloads the profile role.

The owner role cannot be changed through the website. Never share your UID, password, verification link, or secret key publicly.

## 3. Install the social upgrade

After the owner role is assigned, run the full file `supabase/community-upgrade.sql` in SQL Editor.

This migration:
- Adds custom avatar and profile-background URL fields.
- Creates the public `harbor-profile-media` Storage bucket. Images in this bucket are publicly viewable because they are shown on public player cards.
- Restricts upload and delete operations to the signed-in member's own folder.
- Changes posts and comments to publish immediately instead of waiting for manual approval.
- Adds the `moderator` role and permissions to inspect reports and hide reported posts/comments.
- Adds report rate limits and duplicate-report protection.

Run this migration once, after the three earlier schemas. It is designed to be re-runnable and preserves accounts and community content.

## 4. Appoint trusted moderators

Only the owner should appoint moderators. Find the intended person's Auth User UID in **Authentication → Users**, then run:

~~~sql
update public.profiles
set role = 'moderator'
where id = 'AUTH-USER-UUID-HERE'::uuid;
~~~

Use a real trusted person who understands the community rules and can handle reports consistently. You can add more than one moderator; the owner does not have to review every report alone.

To remove moderator permissions, set their role back to `member`. Do not make ordinary members moderators.

## 5. The report desk

The Harbor feed is for ordinary posts and comments; **My Account** is a separate player-card page. Posts and comments appear immediately.

A member can report a post, comment, or profile. Reports arrive in the private **Reported content** desk. A moderator can inspect the reported item, hide a post or comment that breaks the rules, and mark or dismiss the report. Only the owner can ban or unban members.

This is report-based moderation, not an automatic guarantee that all content is safe. Keep the site in supervised testing until multiple trusted moderators, a clear appeal process, and a monitored contact route are in place.

## 6. What a Harbor ban does

A Harbor ban blocks new posts, comments, reactions, follows, friend requests, and reports. It does not erase a person's account or existing content, and does not prevent Supabase sign-in. Only the owner can add or remove Harbor bans. For a full authentication lockout, an authorized project administrator must separately use Supabase Authentication → Users controls.

## 7. Launch safeguards

Before inviting a wider community:
- Have a trusted adult review the providers' current age requirements and terms, the privacy notice, and the account-deletion process.
- Arrange more than one trusted moderator and publish an appeal/contact process.
- Explain clearly that profiles, posts, comments, profile pictures, and profile backgrounds are public.
- Decide how long reports are retained and how account deletion also removes profile images.
- Never expose the service-role key, database password, SMTP credentials, or another secret in website code.
