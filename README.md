This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

# TO DO LIST

Open [http://localhost:3000](http://localhost:3000) with your browser to use this application

## Third-Party Code
* **Next.js:** Core React framework to handle both frontend and backend routes.
* **SQLite:** local-first database persistence without requiring a separate server.
* **Vitest:** Chosen for fast execution speed, and ability to run isolated test against an in-memory database

## Database Design 
* **Tasks Table:** Contains columns for `id` (Primary Key), `title` (Text), `description` (Text), `dueDate` (Date/Text), `topic` (Text), `status` (Text: Todo, In-Progress, Complete), and `isArchived` (Boolean/Timestamp).
* **Design Decisions:** In accordance with the project requirements, tasks are not deleted; archiving is managed via the `isArchived` flag. Additionally, "overdue" is not stored as a status or column in the database; it is derived dynamically at read time by comparing the `dueDate` against the current system date.

## Running it
**Node version:** v20.0.0 onwards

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
