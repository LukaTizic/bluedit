# Bluedit

A question and answer community for developers.

<div align="center">
    <img src="https://img.shields.io/badge/-TypeScript-black?style=for-the-badge&logoColor=white&logo=typescript&color=3178C6" alt="typescript" />
    <img src="https://img.shields.io/badge/-Next_JS-black?style=for-the-badge&logoColor=white&logo=nextdotjs&color=000000" alt="nextdotjs" />
    <img src="https://img.shields.io/badge/-Tailwind_CSS-black?style=for-the-badge&logoColor=white&logo=tailwindcss&color=06B6D4" alt="tailwindcss" />
    <img src="https://img.shields.io/badge/-MongoDB-black?style=for-the-badge&logoColor=white&logo=mongodb&color=47A248" alt="mongodb" />
    <img src="https://img.shields.io/badge/-ShadCN_UI-black?style=for-the-badge&logoColor=white&logo=shadcnui&color=000000" alt="shadcnui" /> 
  </div>
</div>

</br>

## Features

- Sign up with email and password, GitHub or Google
- Ask, edit and delete questions with a Markdown editor
- Answer, vote and save questions to your collection
- Reputation and badges, profiles with questions, answers and top tags
- Search everything from the navbar, or search, filter and page through lists
- Recommended questions based on your activity
- Remote software jobs from [Remotive](https://remotive.com)

## Getting started

1. Copy `.env.example` to `.env.local` and fill it in. MongoDB has to be a
   replica set, which MongoDB Atlas is by default.
2. Install and start the app:

```bash
npm install
npm run dev
```

The app runs on http://localhost:3000.

## Sample content

`npm run seed` adds sample questions, answers and profiles, marked with a "Demo"
label. `npm run seed -- --remove` removes them again. Both use the database in
`.env.local`.
