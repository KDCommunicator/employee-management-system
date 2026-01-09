import { Navigate, Route, Routes } from 'react-router-dom';
import TaskBoard from '../components/tasks/TaskBoard';
import TaskDetail from '../components/tasks/TaskDetail';
import TaskForm from '../components/tasks/TaskForm';

const TasksPage = () => {
    return (
        <Routes>
            <Route index element={<TaskBoard />} />
            <Route path="new" element={<TaskForm />} />
            <Route path=":id" element={<TaskDetail />} />
            <Route path=":id/edit" element={<TaskForm />} />
            <Route path="*" element={<Navigate to="" />} />
        </Routes>
    );
};

export default TasksPage;