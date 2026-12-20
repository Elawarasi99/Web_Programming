# Professor Research & Supervision

A responsive professor website for browsing research areas, projects, and publications; submitting supervision or collaboration enquiries; and managing site content and enquiries in a local demo workspace.

## Run locally

Open `index.html` in a browser, or serve the project directory:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Demo workspace

Use the menu button in the header to open the staff workspace. It supports creating, editing, and deleting research areas, projects, and publications, and viewing, replying to, and closing enquiries. Changes are stored in this browser's `localStorage`.

This is a front-end demonstration, not a production deployment: it has no server, email delivery, account system, or authentication. The workspace is not protected, and its local data is only available in the browser that created it. Do not enter sensitive information.

The professor profile, research, projects, and citations are sample content; replace them with verified details before publishing.