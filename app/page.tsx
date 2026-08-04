import { getTasks } from '@/app/actions';
import TaskApp from '@/components/TaskApp';

export default async function Home() {
  // Pass true so we fetch BOTH active and archived tasks for the new sidebar
  const allTasks = await getTasks(true);

  return (
    <main>
      <TaskApp initialTasks={allTasks} />
    </main>
  );
}