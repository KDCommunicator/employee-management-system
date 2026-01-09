import { Navigate, Route, Routes } from 'react-router-dom';
import TrainingDetail from '../components/training/TrainingDetail';
import TrainingForm from '../components/training/TrainingForm';
import TrainingList from '../components/training/TrainingList';

const TrainingPage = () => {
    return (
        <Routes>
            <Route index element={<TrainingList />} />
            <Route path="new" element={<TrainingForm />} />
            <Route path=":id" element={<TrainingDetail />} />
            <Route path=":id/edit" element={<TrainingForm />} />
            <Route path="*" element={<Navigate to="" />} />
        </Routes>
    );
};

export default TrainingPage;