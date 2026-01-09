import { Navigate, Route, Routes } from 'react-router-dom';
import PerformanceDetail from '../components/performance/PerformanceDetail';
import PerformanceForm from '../components/performance/PerformanceForm';
import PerformanceList from '../components/performance/PerformanceList';

const PerformancePage = () => {
    return (
        <Routes>
            <Route index element={<PerformanceList />} />
            <Route path="new" element={<PerformanceForm />} />
            <Route path=":id" element={<PerformanceDetail />} />
            <Route path=":id/edit" element={<PerformanceForm />} />
            <Route path="*" element={<Navigate to="" />} />
        </Routes>
    );
};

export default PerformancePage;