# What to do next

Current plan: **make volunteer Sign up and contact Send message actually email `brightsightedu@gmail.com`.**

That work is **done on the site**. Human check remaining: confirm the messages landed in Gmail (and spam).

Full spec: `c:\Users\keane\.cursor\plans\form_email_routing_40a0800d.plan.md`  
Site state: [HANDOFF.md](HANDOFF.md)

## Status

| Item | Status |
|------|--------|
| Web3Forms account for `brightsightedu@gmail.com` | Done |
| `VITE_WEB3FORMS_ACCESS_KEY` on Vercel (Production, Preview, Development) | Done — required at build; do not paste the value in chat |
| `WEB3FORMS_ACCESS_KEY` on Vercel (server, unused by live forms) | Done |
| Forms send from the browser to Web3Forms (free plan blocks server POST) | Done |
| Production volunteer + contact success UI + `success: true` from Web3Forms | Done |
| Volunteer form actually hides on success (`[hidden]` override for `.sheet`) | Done in CSS; deploy with this change |
| Real email in the Gmail inbox | **Check** `brightsightedu@gmail.com` and spam for subjects `BrightSightEdu volunteer: {name}` and `BrightSightEdu message: {name}` |
| `contactLead` no longer calls the form a placeholder | Done |
| Local git commit | Done when asked |

## Optional later (not the current plan)

- Delete unused [`api/send.js`](api/send.js) if you do not plan to pay for Web3Forms server-side.
- Custom `.com` domain: client Web3Forms path stays the same; only DNS / Vercel domain settings change.
- Push to GitHub — only if asked. Local git commit was made when asked.

## When a new chat starts

Say: read `HANDOFF.md` and `NEXT-PLAN.md`. Mail send is live; only confirm Gmail arrival if that is still unchecked.
