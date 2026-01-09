import { Navigate, Route, Routes } from 'react-router-dom';
import PayrollGenerator from '../components/payroll/PayrollGenerator';
import PayrollList from '../components/payroll/PayrollList';
import PayslipViewer from '../components/payroll/PayslipViewer';

const PayrollPage = () => {
    return (
        <Routes>
            <Route index element={<PayrollList />} />
            <Route path="new" element={<PayrollGenerator />} />
            <Route path="generate" element={<PayrollGenerator />} />
            <Route path=":id" element={<PayslipViewer />} />
            <Route path="*" element={<Navigate to="" />} />
        </Routes>
    );
};

export default PayrollPage;