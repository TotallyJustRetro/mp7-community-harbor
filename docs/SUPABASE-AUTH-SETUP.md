# Supabase account setup

This guide connects the static GitHub Pages site to Supabase Auth. The first implementation includes email/password registration, email verification, sign-in, sign-out, password reset, and editable creator profiles.

**Keep this in controlled testing until the site operator has reviewed the provider's age requirements, privacy notice, account-deletion process, and moderation coverage.** The current privacy page is still a draft.

## 1. Create a Supabase project

Create a project in the Supabase dashboard. Save the database password somewhere private; it is not needed in this website.

In Project Settings → API (or the project's API Keys page), copy:
- The project URL.
- The publishable key (the browser-safe key, sometimes labelled anon in older projects).

Do not copy a service_role key, secret API key, database password, or SMTP password into GitHub.

## 2. Add the public browser configuration

Open supabase-config.js and replace the two empty values:

~~~js
window.MP7_SUPABASE_CONFIG = {
  url: "https://YOUR-PROJECT-REF.supabase.co",
  publishableKey: "YOUR_PUBLIC_PUBLISHABLE_KEY"
};
~~~

The project URL and publishable key are designed to be visible in browser code. Security comes from database grants and Row Level Security, not hiding this key.

## 3. Create the profiles table and protections

In the Supabase dashboard, open SQL Editor → New query. Copy the entire contents of supabase/schema.sql into the editor and run it.

The schema:
- Creates a public profiles table with username, display name, and short bio.
- Creates a profile automatically when Supabase Auth creates a user.
- Enables Row Level Security.
- Allows reading only the intentionally public profile fields.
- Allows authenticated users to update only their own profile.
- Does not allow browser clients to insert or delete profile records directly.
- Keeps email addresses in Supabase Auth, outside the public profile table.

## 4. Configure Auth URLs

In Authentication → URL Configuration, set the Site URL to:

~~~text
https://totallyjustretro.github.io/mp7-community-harbor/
~~~

Add these redirect URLs to the allow list:
- https://totallyjustretro.github.io/mp7-community-harbor/
- http://localhost:8000/ (only if you use a local preview server)

The sign-up verification and password-reset emails return to the current Harbor page. If you later change the site's domain, update the Site URL and allowed redirect list. This feature branch uses the expected GitHub Pages URL; after merging, test redirects on the actual published domain.

## 5. Email settings

Keep email confirmation enabled while testing. Supabase's built-in email sender is intended for limited testing and has a low rate limit. Configure a trusted custom SMTP provider before inviting a wider group. Do not commit SMTP credentials.

Test both confirmation and password-reset emails before relying on either flow.

## 6. Test locally before public rollout

From the repository folder, run a local static server (for example, python -m http.server 8000) and open http://localhost:8000/.

Test with a dedicated test account:
1. Create an account using a username you have not used before.
2. Confirm the verification email.
3. Sign in.
4. Edit the display name and bio.
5. Sign out and sign in again.
6. Request a password reset and complete it.
7. Confirm a different account cannot change the first account's profile (RLS protects this even if someone edits browser JavaScript).

Do not use a personal password you use on other services. Never ask testers to send you their passwords or verification links.

## 7. Before inviting other people

The account system is a technical foundation, not a complete public community launch. Before public registration, complete these items:
- Replace the draft privacy notice with an accurate notice naming the operator, provider, data handled, retention, support contact, and deletion process.
- Have a trusted adult review the provider's current minimum-age requirements and terms before allowing registration.
- Decide who handles user reports, account abuse, and content moderation, and publish a reliable contact/report process.
- Configure email delivery and confirm account deletion can be handled from the Supabase dashboard by an authorized operator.
- Keep user uploads, discussion posting, and publishing disabled until their own server-side validation and moderation systems exist.

## Troubleshooting

- Accounts are not configured: check both values in supabase-config.js, then reload the deployed site.
- Redirect URL not allowed: add the exact published or local URL under Authentication → URL Configuration.
- Profile table missing: run supabase/schema.sql again in SQL Editor.
- Email does not arrive: check spam and the Auth logs; the default sender is rate-limited, so configure SMTP for sustained testing.
- Username already taken: choose another username; usernames are unique without regard to letter case.

Helpful references:
- Supabase Auth JavaScript reference: https://supabase.com/docs/reference/javascript/auth-signup
- Supabase Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase user profile guidance: https://supabase.com/docs/guides/auth/managing-user-data


## Social hub database setup

After the original `supabase/schema.sql` has been run, run the complete `supabase/social-schema.sql` file in the Supabase SQL Editor. This adds preset profile avatars/themes, posts, comments, Yeah reactions, follows, friend requests, reports, and the achievement catalogue.

New posts and comments are inserted with `pending` status. They are visible to their author while pending, but are not visible in the public feed until a moderator changes the status to `approved` in the Supabase Table Editor. Set inappropriate submissions to `rejected`. Do not give browser users permission to approve their own content.

The initial social hub deliberately has no private messaging, image uploads, or user-to-user file attachments. Keep registration limited to supervised testing until privacy, age/terms, moderation coverage, and account deletion procedures have been reviewed.


## Owner moderation and account roles

After the original account schema and the social schema have both succeeded, run the full supabase/owner-moderation.sql migration. Then follow docs/OWNER-MODERATION-SETUP.md to assign the owner role to your own Auth user.

The website does not provide a role selector. The role is assigned in Supabase SQL Editor using the UUID from Authentication -> Users. Only the owner role can see the moderation desk, inspect all pending posts/comments and reports, approve/reject content, or ban/unban members. Row Level Security enforces these restrictions independently of the UI.

A Harbor ban is a community suspension. It blocks social submissions and interactions but does not delete the Auth account or prevent sign-in. Full sign-in bans are managed separately by a trusted Supabase project administrator.
