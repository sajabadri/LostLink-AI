LostLink AI - standalone Cloudflare deployment
Before using the Windows scripts, complete steps 1-3 of the README deployment guide. Use your own Cloudflare database.
1. Extract the entire ZIP into a folder on Windows.
2. Make sure Node.js LTS is installed (https://nodejs.org/).
3. Double-click DEPLOY-WINDOWS.cmd. Authorize Wrangler in your own browser using the Cloudflare account where lostlink-db and lostlink-ai were created. The script builds, initializes the D1 tables and deploys the Worker.
4. Open the link Wrangler prints. Test a report on two browsers, a spelling mistake and Mark as returned.
No account or billing details are included. No paid plan is required for normal use within Workers/D1 free limits. Unlike the ChatGPT version, the independent website uses a private random device cookie to link each report to its originating browser; this is not verified student authentication. Clearing cookies or switching devices can lose the ability to mark a report returned. Contact details are shared by consent and never returned in bulk lists. The new D1 database starts empty; existing live and browser-local reports are not automatically migrated. Your original ChatGPT Site is not changed. Photos are saved in D1 rather than R2 to avoid requiring a separate paid billing setup. Never add actual personal data as test records.

Mobile update: use UPDATE-MOBILE.cmd to deploy the responsive layout to the same Worker. This command does not run database migrations or reset data.
