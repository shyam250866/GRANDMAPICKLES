# How to Deploy "Grandma's Pickles" to Render

This guide will help you publish your website using [Render](https://render.com), a cloud hosting platform that is easy to use and has a free tier for Node.js web services.

## Prerequisites
1.  **GitHub Account**: You need to stick this code in a GitHub repository.
2.  **Render Account**: Sign up at [render.com](https://render.com).

## Step 1: Push to GitHub
If you haven't already, turn this folder into a git repository and push it to GitHub.

```bash
git init
git add .
git commit -m "Ready for deployment"
# Create a new repository on GitHub.com and follow the instructions to push, usually:
# git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
# git push -u origin master
```

## Step 2: Create a Web Service on Render
1.  Log in to your Render dashboard.
2.  Click **New +** and select **Web Service**.
3.  Connect your GitHub account and select the repository you just created.
4.  Configure the service:
    *   **Name**: `grandmas-pickles` (or whatever you like)
    *   **Region**: Pick the one closest to you (e.g., Singapore for India).
    *   **Branch**: `master` (or `main`)
    *   **Root Directory**: Leave blank (default is `.`)
    *   **Runtime**: `Node`
    *   **Build Command**: `npm install`
    *   **Start Command**: `npm start`
    *   **Instance Type**: `Free`

5.  **Environment Variables**:
    Click on "Advanced" or "Environment Variables" and add:
    *   `Key`: `NODE_VERSION` | `Value`: `20.11.0` (or your local version, check with `node -v`)
    *   `Key`: `JWT_SECRET` | `Value`: (Generate a strong random string)

## Step 3: Deploy
1.  Click **Create Web Service**.
2.  Render will start building your app. You can watch the logs.
3.  Once it says "Live", your site is online! Click the URL provided (e.g., `https://grandmas-pickles.onrender.com`).

## Important Note on Database (SQLite)
> [!WARNING]
> **Data Persistence**: This website uses SQLite, a file-based database (`ecommerce.db`). Docker containers on Render's free tier are **ephemeral**.
>
> **What this means**:
> Every time you deploy a new version or Render restarts your server (automatically happens periodically or after inactivity), **the database file will be reset**, and you will lose all registered users, orders, and products managed via the admin panel.
>
> The `seed.js` script will run on startup (if configured in `app.js`), so you will always start with the default dummy data.
>
> **Solution for Production**:
> If you want to keep data permanently, you must switch to a managed database service like **PostgreSQL** or **MongoDB Atlas**.

## Troubleshooting
- If the build fails, check the "Logs" tab in Render for error messages.
- Ensure your `package.json` has the correct `dependencies`.
- Ensure you are not uploading `node_modules` to GitHub (check `.gitignore`).
