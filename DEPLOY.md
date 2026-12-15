# National Cap Factory — Deployment Guide

## What's in this package
```
index.html          ← main page (entry point)
css/style.css       ← all styles & animations
js/main.js          ← all interactions (vanilla JS, no dependencies)
images/*.jpg        ← 8 site images
```
All paths are **relative**, so the site works from any folder on any server
(e.g. `public_html/`, a subfolder, or the domain root).

## How to upload
1. Unzip this package on your computer.
2. Upload **everything inside** the folder to your web server with an FTP client
   (FileZilla, WinSCP), your host's File Manager (cPanel / Plesk), or
   `rsync`/`scp` — e.g. to `public_html/` on the hosting account.
3. Make sure `index.html` sits at the root of the web folder.
4. Visit your domain in a browser — e.g. `https://www.natcap.co.za/`

## Requirements
- Any static web host (Apache, Nginx, LiteSpeed, Netlify, Cloudflare Pages, S3…).
- No PHP, database or build step needed.
- Google Fonts loads from the internet (fonts.googleapis.com) — needs no setup.

## Notes
- The contact form is front-end only (shows a success state). To make it send
  mail, point it at a form endpoint (e.g. Formspree, EmailJS) or a small
  server-side script — see the `#contactForm` handler in `js/main.js`.
- To edit content: text lives in `index.html`; colours/type in `css/style.css`
  (top `:root` variables).
