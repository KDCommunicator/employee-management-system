import { Navigate, Route, Routes } from 'react-router-dom';
import EmployeeDetail from '../components/employees/EmployeeDetail';
import EmployeeForm from '../components/employees/EmployeeForm';
import EmployeeList from '../components/employees/EmployeeList';

const EmployeesPage = () => {
    return (
        <Routes>
            <Route index element={<EmployeeList />} />
            <Route path="new" element={<EmployeeForm />} />
            <Route path=":id" element={<EmployeeDetail />} />
            <Route path=":id/edit" element={<EmployeeForm />} />
            <Route path="*" element={<Navigate to="" />} />
        </Routes>
    );
};

export default EmployeesPage;