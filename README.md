# Kissa · a personal matcha notebook
**Shiba Matcha edition** — The web configuration is already installed. Skip step 6. Start with section 2 to enable login and secure the database. The sample notebook is disabled.

## 1. Open the project on your Mac

1. Download and unzip matcha.zip in Downloads. In VS Code click **File → Open Folder…**, select **Downloads → matcha** (the folder containing index.html), and click **Open**.
2. Click the Codex icon in the left sidebar. If hidden, press Shift + Command + P, type Codex and choose the command to open its sidebar. Sign in if prompted. Choose local work in this folder if offered. Try “Read README.md, run Kissa locally and help me verify my Firebase configuration. Keep passwords and backups out of Git.”
3. Click **Terminal → New Terminal** and run the following from the project folder.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

If macOS offers to install Apple command line tools, install them and retry. Visit http://localhost:8080/ in Safari. Opening index.html directly in Finder will block JavaScript modules. Control + C stops the preview. This server is only for development.

With config.js set to null you get five illustrated examples. These are stored locally, accessible to anyone using this browser profile. Use sample data while testing. Try opening Strawberry cloud, doubling servings and following the syrup link. Use **Settings → Export JSON** before switching modes if you want the examples in Firebase. Save backups outside the repository. Local sample data remains in browser storage until you clear site data.

## 2. Set up your private database

Use a new dedicated project. Keep the Spark plan and skip all billing prompts.

1. Open https://console.firebase.google.com/ → **Create a project**. Name it Kissa, disable optional Analytics and finish. Confirm the Spark plan.
2. **Build → Authentication → Get started → Sign-in method → Email/Password**. Enable email/password only, then **Save**. Under **Users → Add user**, enter your email and a unique strong password. Store it in your password manager. Copy the resulting **User UID**. If **Authentication → Settings → User actions** offers disabling end-user sign-ups, disable creation after adding yourself. The database UID check protects your entries even if another account is created.
3. **Build → Firestore Database → Create database**. Choose Standard edition if asked, the default database, a nearby region and **Production mode**. Create it. Do not enable test mode or Cloud Storage.
4. Open firestore.rules in VS Code. Replace REPLACE_WITH_OWNER_UID with your UID inside the quotes. Copy the whole file into **Firestore Database → Rules**, replacing the editor contents, then **Publish**. GitHub Pages cannot deploy these rules. Keep the database dedicated to this notebook.
5. In **Rules playground**, simulate a get on /entries/test. Unauthenticated access must fail. Turn authentication on, enter a different UID and verify denial. Repeat with your UID and verify permission. Test a create with sample data too. Never loosen the rules to troubleshoot login.
6. **Project overview → Web** (the angle brackets icon, or gear → Project settings → General → Your apps → Add app → Web). Register Kissa. Leave Firebase Hosting unchecked. Under SDK setup choose Config. Copy only the object inside and including the braces from firebaseConfig. Replace null in config.js with that object and save. Keep the export const config = part. The web configuration is public by design. Never put a password, admin credential, access token or service account key there.
7. In **Authentication → Settings → Authorized domains → Add domain** add localhost and YOUR-USERNAME.github.io if absent. Use your GitHub username, without https or a path.
8. Reload localhost while online. You should see a login form. If it still says sample notebook, stop and check config.js. Sign in. The cloud collection starts empty. Optionally import the sample JSON via **Settings → Import JSON**. Use only your own backups. Imports merge by ID and replace matching entries. Large imports use multiple batches and may partly complete if interrupted.

## 3. Verify before publishing

- In a second private browser window confirm the login screen hides all entries. Sign in as yourself there. In the first window create a syrup and link it to a new matcha. Click **Save entry**. Verify both appear in the second window without refreshing. Check a photo, favorite, edit, duplicate, restore and delete. Sign out and confirm the list disappears.
- Edits are committed when you press Save entry. Favorites and other confirmed changes sync automatically. Wait for saving to finish. Unsaved form text, timer and checklist state are temporary. Use one editor at a time. Concurrent writes to an entry can overwrite each other.
- Cloud mode requires internet for startup and synchronization. The service worker caches the static app shell only. The demo can reopen offline after installation. A photo is resized and saved as JPEG inside its entry. Use JPEG or PNG if a device cannot decode HEIC. Up to five past versions are kept within the size cap. Ingredient scaling changes measured matcha, milk, water and sweetener amounts in the preparation view. Free text, temperatures and syrup batches stay fixed.
- GitHub Pages on a public repo and Firebase Spark target $0/month. Avoid adding billing. Usage limits can interrupt service. Monitor **Firestore Database → Usage**. The app loads your whole collection including compressed photos and history at sign-in. Export backups regularly. See [Firebase pricing](https://firebase.google.com/pricing) and [Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

## 4. Publish the static site

GitHub Pages makes the site code, illustrations and sign-in page public. Private entries live in Firestore. Only publish trusted code. Other Pages sites on the same username share a browser origin, so use a dedicated GitHub account if you host untrusted projects.

1. Sign in at https://github.com/new. Enter **matcha**, choose **Public** for GitHub Free, leave README, license and gitignore unchecked, then **Create repository**.
2. In VS Code open a second terminal with the + button. Replace YOUR-USERNAME below. Check the staged filenames before committing. Do not include personal JSON or images.

```sh
git init
git branch -M main
git add .nojekyll index.html style.css app.js data.js art.js store.js config.js sw.js manifest.webmanifest 192.png 512.png README.md firestore.rules
git status
git commit -m "Build Kissa matcha notebook"
git remote add origin https://github.com/YOUR-USERNAME/matcha.git
git push -u origin main
```

If Git requests identity, run git config user.name "Your Name" and git config user.email "YOUR-GITHUB-EMAIL" in this folder, then retry the commit. If prompted, authorize GitHub in your browser. You can also use VS Code **Source Control → … → Push** and follow its GitHub sign-in prompt.

3. Open the GitHub repository → **Settings → Pages → Build and deployment → Source → Deploy from a branch**. Pick **main** and **/(root)** then **Save**. Check **Actions** for the Pages deploy to finish. Open https://YOUR-USERNAME.github.io/matcha/ and verify sign-in and sync. Stop the local server and confirm the published URL still works.
4. For future edits, increment the cache version suffix in sw.js when changing shell assets. Review git diff, stage the specific files, commit and push. Publish rule changes separately in Firebase.

## 5. Install on iPhone

Open the published HTTPS link in Safari. Tap **Share** (or **… → Share**) → **Add to Home Screen**. If missing, scroll to **Edit Actions** and add it. Enable **Open as Web App** if shown. Tap **Add**. Launch Kissa from its icon, sign in again if needed and verify a favorite appears on the Mac. You can turn the Mac off.

## Project map

index.html and style.css define layout and themes. app.js handles views, forms, preparation tools and backups. data.js defines fields and examples. art.js draws fallback illustrations. store.js chooses local storage or Firebase's modular browser SDK. config.js enables cloud mode. firestore.rules is the server policy. manifest.webmanifest, the PNG icons and sw.js support installation. No build or npm install is needed.
