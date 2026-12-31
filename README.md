# Happy New Year 2027 · Midnight Park

Browser based React and Vite website. It does not need an installer or desktop wrapper.

## Run locally on Windows

1. Open PowerShell in this folder.
2. Install the packages once:

   ```powershell
   npm install
   ```

3. Start the website:

   ```powershell
   npm run dev
   ```

4. Leave PowerShell open and visit the `Local` address Vite prints, usually `http://localhost:5173/`.

Do not open `index.html` directly. Vite serves the React modules and Three.js scene to the browser.

## Controls

- `W`, `A`, `S`, `D`: walk
- `Space`: jump
- Drag: rotate the camera
- Mouse wheel or the `+` / `−` buttons: zoom
- Touch: use the on-screen direction pad and jump button

The two supplied photos appear in the north and south frames by default. You can replace either with JPG, PNG, or WEBP; replacements stay in the browser session.

Use **Close Moments** in the top navigation to glide through cinematic close-ups. The wand button in the top-right opens the Roblox-to-real-life prompt builder.

## Production build

```powershell
npm run build
```

## Publish with GitHub Pages

This project includes a GitHub Actions workflow at `.github/workflows/deploy.yml`. It builds the website and publishes it whenever you push to the `main` branch.

1. On GitHub, create a new repository. You can make it public if you want anyone to visit the live site.
2. Extract this project ZIP on your computer. Open PowerShell in the extracted project folder.
3. Connect the folder to your new repository and push the files. Replace `YOUR-USERNAME` and `YOUR-REPOSITORY` with your GitHub details:

   ```powershell
   git init
   git add .
   git commit -m "Add Happy New Year park website"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
   git push -u origin main
   ```

4. In the repository on GitHub, open **Settings → Pages**. Under **Build and deployment**, set **Source** to **GitHub Actions**.
5. Open the **Actions** tab and wait for **Deploy website to GitHub Pages** to finish successfully. GitHub will show the live page link in the workflow run and in **Settings → Pages**.

For a repository named `YOUR-REPOSITORY`, the address is usually `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`. If you name the repository `YOUR-USERNAME.github.io`, the address is `https://YOUR-USERNAME.github.io/`.

Push later changes to `main` to publish an updated version. Do not upload `node_modules`; GitHub Actions installs the packages from `package-lock.json` when it builds the site.
