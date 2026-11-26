<div align="center">

# HMSI UNPAM Portal

A digital portal for the Information Systems Student Association (HMSI) at Universitas Pamulang. It brings public-facing organization information and internal activity management together in one application.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Node.js](https://img.shields.io/badge/Node.js-22%2B-5FA04E?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](LICENSE)
[![Status](https://img.shields.io/badge/status-in%20development-blue)](#project-status)

[Bahasa Indonesia](README.md) · [API documentation](docs/api.md) · [Report an issue](https://github.com/oddycosplay/hmsi-unpam-website/issues)

</div>

---

## Project overview

The HMSI UNPAM Portal combines a public information website with an internal operations dashboard. Students can browse news, events, announcements, galleries, organization profiles, and activity information, while authorized staff manage workflows according to role-based access.

## Product preview

### Homepage

<p align="center">
  <img src="docs/revisi-review/beranda-sesudah-penuh.png" alt="Screenshot of the HMSI UNPAM Portal homepage" width="100%">
</p>

### News and sign-in

<table>
  <tr>
    <td align="center" width="50%"><strong>News</strong><br><br><img src="docs/revisi-review/berita-atas.png" alt="Screenshot of the HMSI news page" width="100%"></td>
    <td align="center" width="50%"><strong>Sign in</strong><br><br><img src="docs/revisi-review/login-sesudah.png" alt="Screenshot of the HMSI sign-in page" width="100%"></td>
  </tr>
</table>

### Internal dashboard

<p align="center">
  <img src="docs/mockups/Pemantauan%20program%20kerja,%20Kaprodi%20(PRO-7,%20PRO-8)@2x.png" alt="Design mockup of the study program head's work-program monitoring dashboard" width="82%">
</p>

> **Note:** The dashboard image is a design mockup, not a screenshot of the running application. The news and sign-in images are screenshots from the project's review documentation.

## Highlights

- **Public information:** news, events, announcements, galleries, achievements, publications, and work programs.
- **Organization profile:** HMSI history, vision and mission, logo philosophy, leadership structure, elections, and recruitment.
- **Student services:** feedback, contact, event registration, student business, partnerships, and financial transparency.
- **Role-aware workspace:** management features for officers, advisors, program heads, administrators, and members.
- **Activity administration:** proposals, activity reports, document archives, meeting minutes, periodic reports, and work-program monitoring.
- **Server-enforced access:** each role, position, and division can only open and change the data it is responsible for.
- **SEO:** per-page titles and descriptions, structured data, `robots.txt`, `sitemap.xml`, and a 404 page.
- **English interface (in development):** the EN switch is still locked. To try it, start the dev server with `VITE_INGGRIS=1`.

## Access summary

| Data | Who can change it |
| --- | --- |
| Fundraising | Treasurer (the Chairperson only views reports) |
| Recruitment applicants | PAO, Admins, interview panel (BPH may view) |
| Open Recruitment | BPH and PAO |
| BILAS (student feedback) | BPH |
| Contact messages | BPH and the PAO Division Head and Deputy Secretary |
| HMSI profile | Chairperson, General Secretary, Treasurer |
| Achievements | Interests and Talents division, Chairperson, General Secretary, Treasurer |

Super Admins can manage everything.

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, React Router |
| Backend | Node.js, Express 5 |
| Database | SQLite via `better-sqlite3` |
| Validation and security | Zod, bcrypt, httpOnly cookies, JWT, and request rate limiting |

## Getting started

**Requirements:** Node.js 22 or later and npm.

Install the frontend and backend dependencies, then create the local environment file:

```bash
npm run setup
cp server/.env.example server/.env
```

Edit `server/.env` before starting the application. Replace `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` with unique, secure values. Do not use the example credentials in shared or production environments, and do not commit `server/.env`.

Start the frontend and backend together:

```bash
npm run dev
```

- Frontend: <http://localhost:5176>
- API: <http://localhost:3001>

On first startup, the server creates an initial administrator account from `ADMIN_EMAIL` and `ADMIN_PASSWORD` if no administrator exists yet.

## Development commands

| Command | Description |
| --- | --- |
| `npm run setup` | Install frontend and backend dependencies. |
| `npm run dev` | Start Vite and Express in development mode. |
| `npm run dev:client` | Start only the frontend; API features still require the backend. |
| `npm run build` | Type-check, build the frontend, and prerender pages. |
| `npm run typecheck` | Run the TypeScript type check. |
| `npm run test` | Run frontend and server tests with Vitest. |
| `npm --prefix server run dev` | Start only the backend in watch mode. |
| `npm --prefix server start` | Start the backend without watch mode. |

## Repository structure

```text
src/
  components/    UI components and page sections
  data/          Static content and data
  lib/           API client, authentication, and utilities
  pages/         Public, authentication, and dashboard pages
server/          Express API and SQLite database
public/          Static assets
scripts/         Build and prerender scripts
docs/            Technical documentation, mockups, and screenshots
```

## Documentation

- [API documentation](docs/api.md)
- [Database documentation](docs/database.md)
- [Account roles and access](docs/peran-akun.md)
- [Page map](docs/peta-tampilan.md)

Verification and password reset emails are sent using the `SMTP_*` variables in `server/.env`. Without SMTP, the email content (including verification and reset links) is printed to the server log, so **SMTP is required in production**.

## Running in production

```bash
npm run setup
npm run build
NODE_ENV=production npm --prefix server start
```

Before starting, check `server/.env`:

- `APP_URL` must exactly match the site address (including `https` and `www`), with no trailing slash. Otherwise sign-in and every form submission are rejected.
- `JWT_SECRET` must be your own random string.
- Back up the database before upgrading; new columns are added automatically when the server starts.

## Project status

This project is under active development. Features and documentation may change; integrations and workflows should be validated in the intended deployment environment.

## License

This project is licensed under the [Apache License 2.0](LICENSE).
