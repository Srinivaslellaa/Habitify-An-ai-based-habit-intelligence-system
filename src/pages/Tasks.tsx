/**
 * Tasks Page
 * Dedicated workspace for daily to-do tasks and quick notes
 */

import { motion } from 'framer-motion';
import TaskBoard from '../components/tasks/TaskBoard';

const TasksPage = () => {
  return (
    <div className="min-h-screen w-full transition-all">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
            Tasks & Notes
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Capture one-off to-dos, quick notes, and daily priorities alongside your habits.
          </p>
        </motion.div>

        <TaskBoard />
      </div>
    </div>
  );
};

export default TasksPage;
