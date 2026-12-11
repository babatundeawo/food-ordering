# Publishing the site

The site publishes itself every time files are pushed to the `main` branch.

## First time

1. Finish `FIREBASE_SETUP.md` steps 1 to 5 (the four secrets).
2. Open https://github.com/babatundeawo/food-ordering/settings/pages
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Open the **Actions** tab, click **Deploy to GitHub Pages** on the left, then **Run workflow**, then **Run workflow** again.
5. Wait about two minutes for a green tick. Your site is at https://babatundeawo.github.io/food-ordering/

## If the run shows a red cross

Click the failed run, then the failed step. The first step names any missing secret. Add it, then click **Re-run all jobs**.

## Updating the site later

Change a file, commit, and push to `main`. The site updates by itself in about two minutes. People who have installed the app see a "A new version is ready" message with a Refresh button.

## Checking it worked

- The home page loads and shows your menu.
- On a phone, the browser offers **Install** (or Share, then Add to Home Screen on iPhone).
- Turn on airplane mode and reload: you see the offline page, not a browser error.
