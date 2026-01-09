import { Navigate, Route, Routes } from 'react-router-dom';
import AttendanceDashboard from '../components/attendance/AttendanceDashboard';
import AttendanceReport from '../components/attendance/AttendanceReport';
import CheckInOut from '../components/attendance/CheckInOut';

const AttendancePage = () => {
    return (
        <Routes>
            <Route index element={<AttendanceDashboard />} />
            <Route path="check-in" element={<CheckInOut />} />
            <Route path="reports" element={<AttendanceReport />} />
            <Route path="*" element={<Navigate to="" />} />
        </Routes>
    );
};

export default AttendancePage;