# Accorda — Cloud setup (GitHub → Netlify)

This setup gives you a cloud-hosted source repository and automatic deployments. You push code to GitHub; Netlify builds/deploys it automatically. The OurScent key is stored as a Netlify secret, not in GitHub and not in the browser.

## What you need

- A GitHub account
- A Netlify account
- An OurScent API key
- This complete project folder (the folder containing `index.html`, `netlify.toml`, and `netlify/functions/ourscent.mjs`)

## 1. Create the GitHub repository

1. Sign in at https://github.com/new
2. Repository name: `accorda`
3. Choose **Private** (recommended).
4. Do not initialise with a README, `.gitignore`, or licence; this project already contains its files.
5. Create repository.

## 2. Upload the project to GitHub

### Simple browser method

1. Extract the downloaded ZIP on your computer.
2. Open the extracted `Accorda-handoff` folder.
3. In your new GitHub repository, choose **Add file → Upload files**.
4. Drag the *contents* of `Accorda-handoff` into the upload area. Make sure `index.html` and `netlify.toml` are at the repository root, and the `netlify/functions/ourscent.mjs` file remains in its folders.
5. Commit the upload to the `main` branch.

Do not upload a real `.env` file or paste the API key into any project file. `.gitignore` excludes local secrets.

### Optional terminal method

Run these commands from inside the extracted `Accorda-handoff` folder, replacing `YOUR_GITHUB_USERNAME`:

```bash
git init
git add .
git commit -m "Initial Accorda cloud deployment"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/accorda.git
git push -u origin main
```

## 3. Connect GitHub to Netlify

1. Sign in at https://app.netlify.com/.
2. Choose **Add new project → Import an existing project**.
3. Choose **GitHub** and authorise Netlify if asked.
4. Select the private `accorda` repository.
5. Configure the build:
   - Branch to deploy: `main`
   - Build command: leave blank
   - Publish directory: `.`
   - Functions directory: `netlify/functions` (already declared in `netlify.toml`)
6. Choose **Deploy**.

Netlify will now watch the GitHub repository. Each new commit pushed to `main` triggers a new deployment automatically. This is the cloud automation: it deploys committed changes; it does not independently edit the app or invent content.

## 4. Add the OurScent API key in Netlify

1. Open the Accorda project in Netlify.
2. Go to **Project configuration** (older UI: **Site configuration**).
3. Open **Environment variables**.
4. Select **Add a variable**.
5. Set the key/name to `OURSCENT_API_KEY`.
6. Paste your OurScent API key as the value.
7. Save. Set its scope to all deploy contexts if Netlify asks and you want it available on production and previews.
8. Trigger a new deploy: **Deploys → Trigger deploy → Deploy site**.

Never put this key in `index.html`, GitHub files, a public issue, or a chat message. The Netlify Function reads it server-side from `process.env`.

## 5. Verify the integration

After deployment:

1. Open the deployed Accorda URL.
2. Open a perfume detail page and check whether its bottle image loads.
3. In a browser tab, visit `https://YOUR-ACCORDА-SITE/.netlify/functions/ourscent?action=notes` (replace with your actual site hostname; use normal Latin characters in the hostname). If the key is configured, the function should return an OurScent response or a provider error. A `missing_api_key` response means the environment variable is absent from that deploy.
4. If the function returns an upstream error, check that the OurScent key is active and that the provider endpoint/plan permits the requested data.

## 6. Future updates

Edit the files locally or through GitHub, commit, and push to `main`. Netlify automatically redeploys. To roll back, use Netlify's Deploys page to publish a previous successful deploy.

## Security and limitations

- Keep the GitHub repository private unless you intentionally want the source public.
- Never commit credentials. If a key is accidentally committed, revoke/rotate it immediately; deleting the file in a later commit does not make the old secret safe.
- This is a GitHub-to-Netlify continuous deployment workflow, not an autonomous coding agent. It deploys changes after you approve and push them.
- Live OurScent image retrieval cannot be confirmed until you add a valid API key and test the deployed function.
- Check OurScent's current API terms, quotas, and image rights before commercial use.
