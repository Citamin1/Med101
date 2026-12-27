<p align="center"><img src="public/icon-192.png" alt="Med101 icon" width="96"></p>

<h1 align="center">Med101</h1>
<p align="center"><b>Learn. Practice. Improve.</b><br>
A study and MCQ practice platform for MBBS students.</p>
<p align="center"><a href="https://med101.space"><b>med101.space</b></a></p>

<p align="center">
  <img src="docs/screenshots/home.png" alt="Home screen with semesters and subjects" width="300">
  &nbsp;&nbsp;
  <img src="docs/screenshots/sign-in.png" alt="Sign-in screen" width="300">
</p>

## Features

**Study**
- 10,000+ multiple-choice questions, organised by semester, subject and topic
- Quizzes and mock exams
- Review of wrong and important questions, plus weak topics
- Quiz history and resume where you left off
- Question search, answer keys, a PDF library and exam countdowns

**Together**
- Friends and Challenge Rooms
- Leaderboard and live online count

**Account and app**
- Google or email sign-in, with one active device per account
- Guest view of the semesters and subjects before signing in
- Push notifications and question reporting

**Admin**
- Question upload and fixes, broadcasts, notices, exam schedule, user management, analytics and backups

## Tech stack

| Part | Uses |
| --- | --- |
| Frontend | React 19, Vite, React Router |
| Data and sign-in | Firebase (Authentication, Firestore, Realtime Database) |
| Server functions | Python on Vercel (`api/`) |
| Hosting | Vercel |
| Backup | Firebase Hosting and Cloud Functions (see [backup/](backup/README.md)) |

## Project layout

| Folder | Contents |
| --- | --- |
| `src/` | React app |
| `api/` | Server functions |
| `public/` | Question data, answer keys, images and icons |
| `scripts/` | Build and maintenance scripts |
| `backup/` | Firebase fallback |

## Run locally

Needs a recent Node.js and npm.

```bash
npm install
npm run dev
```

Before pushing:

```bash
npm run lint
npm run build
```

## Configuration

See `.env.example`. Never commit API keys, service-account credentials, bot tokens or real user data.

## Content

The questions and answer keys belong to the college or their original authors. Med101 does not claim ownership of them.

## Contact

support@med101.space
