# Battery: energy and faith tracker
## Put it online (GitHub Pages)
1. On github.com create a new public repository, e.g. `battery`.
2. "Add file" > "Upload files": upload everything inside this folder (not the zip itself). Commit.
3. Settings > Pages > Source "Deploy from a branch", branch `main`, folder `/ (root)`, Save.
4. After a minute or two open `https://YOUR-USERNAME.github.io/battery/`.
## Install
Android Chrome: menu > "Add to Home screen" > "Install". Computer Chrome: install icon in the address bar.
## Data
Logs are stored only in your browser, never in the repository. Export a backup regularly; clearing site data erases logs.
## Releasing an update
1. Edit your files.
2. In `app.js`, raise `VER` (e.g. 1.2) and add a line for it at the start of `NEWS`.
3. Put the same number in `version.json`.
4. Upload the changed files together. Open apps then show "An update is ready".
