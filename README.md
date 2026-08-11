This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

# TO DO LIST

To install all required dependencies :

```bash
npm install
```
To execute test suite against arbitrary database :

```bash
npm run test
```

To run local development server :
```bash
npm run dev
```


Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Third-Party Code
* **Next.js:** Core React framework to handle both frontend and backend routes.
* **SQLite:** local-first database persistence without requiring a separate server.
* **Vitest:** 

## Database Design 
* **Tasks Table:** Contains columns for `id` (Primary Key), `title` (Text), `description` (Text), `dueDate` (Date/Text), `topic` (Text), `status` (Text: Todo, In-Progress, Complete), and `isArchived` (Boolean/Timestamp).
* **Design Decisions:** In accordance with the project requirements, tasks are not deleted; archiving is managed via the `isArchived` flag. Additionally, "overdue" is not stored as a status or column in the database; it is derived dynamically at read time by comparing the `dueDate` against the current system date.

## Running it
**Node version:** v20.0.0 onwards

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
