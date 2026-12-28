# Now

The page runs on Cloudflare at https://valentine.ezrashively.com, as the Worker `valentine`. Its old GitHub address, which is on the NFC tags, forwards there with the `?code=` kept.

- **Publish a change:** `wrangler deploy` in this folder. A push to GitHub no longer publishes anything.
- **What goes online:** only the files named in `scripts/make-site.mjs`. Never add the private lists.
- **Check:** `node --test`.
- **Why there is a small Worker:** iPhones ask for audio in parts, and Cloudflare's static files don't do that.
- **Old address:** the forwarder is the repository `ezrashivelystjarna.github.io`. The tags depend on it, so keep it public.

## Not done
- Personal messages: Google refuses the lookup ("You need access"), so everyone sees the general message. This was already so before the move. Fix: in the Google Sheet, Extensions > Apps Script > Deploy > Manage deployments, set "Who has access" to "Anyone". Editing the existing deployment keeps its address.
- One real NFC tag has to be tapped with a phone after the move.
