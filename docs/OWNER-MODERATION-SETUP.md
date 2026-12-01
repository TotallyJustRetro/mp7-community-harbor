# Harbor owner and moderation setup

Run this migration only after supabase/schema.sql and supabase/social-schema.sql have both succeeded.

## 1. Run the owner moderation migration

Open Supabase SQL Editor and run the complete file supabase/owner-moderation.sql.

It adds:
- A role field on profiles: member, moderator, or owner.
- An owner-only moderation queue for pending posts and comments.
- Owner-only report review.
- A harbor_bans table that blocks banned accounts from posting, commenting, reacting, following, sending/responding to friend requests, and reporting.
- Database policies that prevent non-owners from reading the global queue or changing moderation status.

Bans are community suspensions, not deletion of Supabase Auth accounts. A banned user can still sign in to view the suspension notice and account settings. For a full authentication lockout, a trusted project administrator must separately use Supabase Authentication -> Users controls.

## 2. Make your own account the owner

Do this from the Supabase dashboard as the project owner:

1. Open Authentication -> Users.
2. Find the account you personally control.
3. Copy its User UID (the UUID), not the email address.
4. In SQL Editor, run this query after replacing the placeholder with that UUID:

~~~sql
update public.profiles
set role = 'owner'
where id = 'PASTE-YOUR-USER-UUID-HERE'::uuid;
~~~

5. Confirm the query reports UPDATE 1.
6. Sign out of Community Harbor and sign back in, or refresh after signing in, so the site reloads the updated profile role.

The owner role is not editable through the website profile editor. Never share your UID, password, verification link, or secret key publicly.

## 3. Owner control room

When the owner account opens the signed-in Community Harbor, a Moderation tab appears. It shows pending posts, pending comments, and open reports. Owners can approve/reject posts and comments, resolve/dismiss reports, and ban/unban members.

Only owner accounts can see the moderation tab. Supabase Row Level Security independently enforces those permissions, so manually changing browser code does not grant moderation access.

## 4. What a Harbor ban does

A Harbor ban blocks new posts, comments, reactions, follows, friend requests, and reports. It does not erase a person's account or existing content. You can remove the ban from their profile or the moderation panel. Use a clear, factual reason; do not put private details in the reason field.

If a serious issue requires preventing someone from signing in at all, the project administrator must use Supabase Auth's user-management controls. Do not try to disable accounts by editing the public profile table.

## 5. Launch safeguards

Keep this as supervised testing. Before inviting people broadly:
- Have a trusted adult review provider age requirements and terms, the privacy notice, moderation coverage, reports, and the account-deletion process.
- Decide how users can appeal moderation decisions.
- Keep private messages and image uploads disabled until there is a safe reporting/moderation process.
- Never expose the service-role key, database password, SMTP credentials, or another secret in website code.
