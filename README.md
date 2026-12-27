# GetDreamJob

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000000?logo=shadcnui&logoColor=white)

## Overview

GetDreamJob is a job vacancy site for the country of Georgia. Companies post vacancies, job seekers search and apply, and admins review companies and posts. This repository holds the front end.

- Live site: https://getdreamjob.vercel.app
- Back end repository: https://github.com/nodokvi-cmyk/dreamjob-backend

I designed and built the whole project on my own.

## Features

### Visitors

- Search vacancies and filter them by city, category, work mode, employment type, and pay.
- Browse companies, their ratings, and their open and past vacancies.
- Read a "How it works" guide for job seekers and companies.
- Ask a chat assistant about vacancies.
- Use a light, dark, or system theme.

### Accounts

- Sign up with an email code, or continue with Google.
- Reset a password, change the email address, or delete the account.

### Job seekers

- Keep a profile with a photo, a PDF CV, and privacy settings.
- Apply with a message, a CV, and a cover letter, then track, withdraw, or reapply.
- Bookmark vacancies and rate companies.
- Post up to three active publications that describe the work they want.
- Accept or decline invitations from companies.
- Get notifications about applications and invitations.

### Companies

- Create, edit, submit, extend, and close vacancies, with photos.
- Review applicants and set the status of each application.
- Browse job seeker publications and send invitations.
- Choose a plan, and pay for paid plans or single vacancies on Stripe pages.
- Get notifications about vacancies, applications, and billing.

### Admins

- Approve or revoke companies.
- Approve or reject vacancies and publications.
- Delete vacancies and users.

### Search engines and sharing

- Sitemap, robots file, job posting structured data, and generated preview images for shared links.

## Tech stack

- [Next.js 16](https://nextjs.org) with the App Router and Cache Components
- [React 19](https://react.dev)
- [TypeScript 5](https://www.typescriptlang.org) in strict mode
- [Tailwind CSS 4](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com) with [Radix UI](https://www.radix-ui.com) and [Lucide](https://lucide.dev) icons
- [ESLint 9](https://eslint.org)

## Setup

Next.js 16 requires Node.js 20.9 or later. You also need npm. The [back end](https://github.com/nodokvi-cmyk/dreamjob-backend) must be running, by default at `http://localhost:3000`.

```bash
git clone https://github.com/nodokvi-cmyk/dreamjob-frontend.git
cd dreamjob-frontend
npm install
cp .env.example .env
```

Fill in `.env`.

## How to run

Development server:

```bash
npm run dev
```

Production build:

```bash
npm run build
npm run start
```

Both servers listen on http://localhost:3001.
