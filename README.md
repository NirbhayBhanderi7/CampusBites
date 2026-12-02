# CampusBites

## Open the website

Open the project with a static preview such as VS Code Live Server. Use the same browser and site address each time so browser storage remains available to the website.

No Node.js server or `npm start` command is required.

## Browser-only demo

Student accounts, sign-in sessions, canteen/menu edits, carts, and orders are stored in this browser using `localStorage` and `sessionStorage`. Passwords are salted and SHA-256 hashed in the browser, but client-side authentication is for demonstration only and is not secure enough for production or sensitive accounts.

Student pages redirect to student sign-in when no session exists. Admin pages redirect to the admin sign-in page. Signing out clears the session.
