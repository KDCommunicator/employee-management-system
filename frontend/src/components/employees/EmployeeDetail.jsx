import {
    AlertCircle,
    Briefcase,
    Building,
    Calendar,
    CheckCircle,
    ChevronLeft,
    Clock,
    CreditCard,
    DollarSign,
    Download,
    Edit,
    ExternalLink,
    FileText,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
    PhoneCall,
    Printer,
    Star,
    Target,
    User
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { attendanceAPI } from '../../api/attendance';
import { employeesAPI } from '../../api/employees';
import { payrollAPI } from '../../api/payroll';
import { performanceAPI } from '../../api/performance';
import { tasksAPI } from '../../api/tasks';
import LoadingSpinner from '../common/LoadingSpinner';

const EmployeeDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [performanceData, setPerformanceData] = useState([]);
    const [attendanceData, setAttendanceData] = useState(null);
    const [payrollData, setPayrollData] = useState(null);
    const [tasksData, setTasksData] = useState([]);

    useEffect(() => {
        fetchEmployeeData();
    }, [id]);

    const fetchEmployeeData = async () => {
        try {
            setLoading(true);
            const [employeeData, performance, attendance, payroll, tasks] = await Promise.all([
                employeesAPI.getById(id),
                performanceAPI.getByEmployeeId(id),
                attendanceAPI.getEmployeeAttendance(id),
                payrollAPI.getEmployeePayroll(id),
                tasksAPI.getEmployeeTasks(id)
            ]);

            setEmployee(employeeData);
            setPerformanceData(performance);
            setAttendanceData(attendance);
            setPayrollData(payroll);
            setTasksData(tasks);
        } catch (error) {
            console.error('Error fetching employee data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const config = {
            'ACTIVE': { color: 'bg-green-100 text-green-800', label: 'Active' },
            'INACTIVE': { color: 'bg-red-100 text-red-800', label: 'Inactive' },
            'ON_LEAVE': { color: 'bg-yellow-100 text-yellow-800', label: 'On Leave' },
            'TERMINATED': { color: 'bg-gray-100 text-gray-800', label: 'Terminated' },
        };

        return (
            <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${config[status]?.color || 'bg-gray-100 text-gray-800'}`}>
                {config[status]?.label || status}
            </span>
        );
    };

    const getEmploymentType = (type) => {
        switch (type?.toUpperCase()) {
            case 'FULL_TIME':
                return { label: 'Full-time', color: 'bg-blue-100 text-blue-800' };
            case 'PART_TIME':
                return { label: 'Part-time', color: 'bg-purple-100 text-purple-800' };
            case 'CONTRACT':
                return { label: 'Contract', color: 'bg-orange-100 text-orange-800' };
            case 'INTERN':
                return { label: 'Intern', color: 'bg-pink-100 text-pink-800' };
            case 'FREELANCE':
                return { label: 'Freelance', color: 'bg-teal-100 text-teal-800' };
            default:
                return { label: type || 'N/A', color: 'bg-gray-100 text-gray-800' };
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatCurrency = (amount) => {
        if (!amount) return 'N/A';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    const calculateAge = (dateOfBirth) => {
        if (!dateOfBirth) return 'N/A';
        const today = new Date();
        const birthDate = new Date(dateOfBirth);
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };

    const calculateTenure = (hireDate) => {
        if (!hireDate) return 'N/A';
        const today = new Date();
        const startDate = new Date(hireDate);
        const years = today.getFullYear() - startDate.getFullYear();
        const months = today.getMonth() - startDate.getMonth();

        let tenure = '';
        if (years > 0) {
            tenure += `${years} year${years > 1 ? 's' : ''}`;
        }
        if (months > 0) {
            if (tenure) tenure += ', ';
            tenure += `${months} month${months > 1 ? 's' : ''}`;
        }

        return tenure || 'Less than 1 month';
    };

    const handlePrint = () => {
        window.print();
    };

    const handleExport = () => {
        // Implement export functionality
        alert('Exporting employee data...');
    };

    if (loading) {
        return <LoadingSpinner />;
    }

    if (!employee) {
        return (
            <div className="text-center py-12">
                <User className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <h3 className="text-lg font-medium text-gray-700 mb-2">Employee not found</h3>
                <p className="text-gray-500 mb-6">The requested employee does not exist.</p>
                <button
                    onClick={() => navigate('/employees')}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center mx-auto"
                >
                    <ChevronLeft className="h-5 w-5 mr-2" />
                    Back to Employees
                </button>
            </div>
        );
    }

    const employmentType = getEmploymentType(employee.employmentType);
    const age = calculateAge(employee.dateOfBirth);
    const tenure = calculateTenure(employee.hireDate);

    return (
        <div className="max-w-7xl mx-auto px-4 py-6">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center">
                        <button
                            onClick={() => navigate('/employees')}
                            className="mr-4 p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">Employee Details</h1>
                            <p className="text-gray-600">Complete profile and information</p>
                        </div>
                    </div>

                    <div className="flex space-x-3">
                        <button
                            onClick={handlePrint}
                            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 flex items-center"
                        >
                            <Printer className="h-4 w-4 mr-2" />
                            Print
                        </button>
                        <button
                            onClick={handleExport}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center"
                        >
                            <Download className="h-4 w-4 mr-2" />
                            Export
                        </button>
                        <Link
                            to={`/employees/${id}/edit`}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center"
                        >
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Link>
                    </div>
                </div>

                {/* Employee Header Card */}
                <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between">
                        <div className="flex items-center mb-4 md:mb-0">
                            <div className="relative">
                                <div className="h-24 w-24 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center">
                                    <span className="text-3xl font-bold text-blue-600">
                                        {employee.firstName?.charAt(0)}{employee.lastName?.charAt(0)}
                                    </span>
                                </div>
                                <div className="absolute bottom-2 right-2">
                                    {getStatusBadge(employee.status)}
                                </div>
                            </div>

                            <div className="ml-6">
                                <div className="flex items-center mb-2">
                                    <h2 className="text-2xl font-bold text-gray-800">
                                        {employee.firstName} {employee.lastName}
                                    </h2>
                                    <span className={`ml-3 px-3 py-1 rounded-full text-sm font-medium ${employmentType.color}`}>
                                        {employmentType.label}
                                    </span>
                                </div>
                                <p className="text-lg text-gray-600 mb-2">{employee.jobTitle}</p>
                                <div className="flex items-center space-x-4 text-gray-500">
                                    <span className="flex items-center">
                                        <Building className="h-4 w-4 mr-2" />
                                        {employee.department}
                                    </span>
                                    <span className="flex items-center">
                                        <Calendar className="h-4 w-4 mr-2" />
                                        ID: {employee.employeeId}
                                    </span>
                                    <span className="flex items-center">
                                        <Clock className="h-4 w-4 mr-2" />
                                        {tenure}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Quick Stats */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-blue-600">4.8</div>
                                <div className="text-sm text-gray-600">Rating</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-green-600">96%</div>
                                <div className="text-sm text-gray-600">Attendance</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-purple-600">
                                    {tasksData?.length || 0}
                                </div>
                                <div className="text-sm text-gray-600">Tasks</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-orange-600">
                                    {performanceData?.length || 0}
                                </div>
                                <div className="text-sm text-gray-600">Reviews</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200 mb-6">
                    <nav className="flex space-x-8 overflow-x-auto">
                        {['overview', 'performance', 'attendance', 'payroll', 'tasks', 'documents', 'history'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`py-3 px-1 font-medium text-sm border-b-2 whitespace-nowrap transition-colors duration-200 ${activeTab === tab
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                            </button>
                        ))}
                    </nav>
                </div>
            </div>

            {/* Content based on active tab */}
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Personal Information */}
                        <div className="bg-white rounded-xl shadow-sm p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <User className="h-5 w-5 mr-2 text-blue-600" />
                                Personal Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-500 mb-1">Full Name</label>
                                        <p className="text-gray-800">{employee.firstName} {employee.lastName}</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-500 mb-1">Employee ID</label>
                                        <p className="text-gray-800 font-mono">{employee.employeeId}</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-500 mb-1">Date of Birth</label>
                                        <p className="text-gray-800">{formatDate(employee.dateOfBirth)} ({age} years)</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-500 mb-1">Gender</label>
                                        <p className="text-gray-800">{employee.gender || 'N/A'}</p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-500 mb-1">Contact Email</label>
                                        <div className="flex items-center text-gray-800">
                                            <Mail className="h-4 w-4 mr-2 text-gray-400" />
                                            {employee.email}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-500 mb-1">Phone Number</label>
                                        <div className="flex items-center text-gray-800">
                                            <Phone className="h-4 w-4 mr-2 text-gray-400" />
                                            {employee.phone || 'N/A'}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-500 mb-1">Address</label>
                                        <div className="flex items-start text-gray-800">
                                            <MapPin className="h-4 w-4 mr-2 text-gray-400 mt-0.5 flex-shrink-0" />
                                            <div>
                                                <p>{employee.address || 'N/A'}</p>
                                                <p className="text-sm text-gray-600">
                                                    {employee.city}, {employee.state} {employee.postalCode}
                                                </p>
                                                <p className="text-sm text-gray-600">{employee.country}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Employment Information */}
                        <div className="bg-white rounded-xl shadow-sm p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <Briefcase className="h-5 w-5 mr-2 text-blue-600" />
                                Employment Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-500 mb-1">Department</label>
                                        <p className="text-gray-800 flex items-center">
                                            <Building className="h-4 w-4 mr-2 text-gray-400" />
                                            {employee.department}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-500 mb-1">Job Title</label>
                                        <p className="text-gray-800">{employee.jobTitle}</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-500 mb-1">Employment Type</label>
                                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${employmentType.color}`}>
                                            {employmentType.label}
                                        </span>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-500 mb-1">Work Location</label>
                                        <p className="text-gray-800">{employee.workLocation || 'N/A'}</p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-500 mb-1">Hire Date</label>
                                        <p className="text-gray-800 flex items-center">
                                            <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                                            {formatDate(employee.hireDate)}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-500 mb-1">Tenure</label>
                                        <p className="text-gray-800">{tenure}</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-500 mb-1">Salary</label>
                                        <p className="text-gray-800 flex items-center">
                                            <DollarSign className="h-4 w-4 mr-2 text-gray-400" />
                                            {formatCurrency(employee.salary)}/year
                                        </p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-500 mb-1">Status</label>
                                        <div className="mt-1">{getStatusBadge(employee.status)}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-6">
                        {/* Quick Actions */}
                        <div className="bg-white rounded-xl shadow-sm p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
                            <div className="space-y-3">
                                <Link
                                    to={`/attendance/check-in-out?employee=${employee.id}`}
                                    className="flex items-center justify-between p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors duration-200"
                                >
                                    <div className="flex items-center">
                                        <Clock className="h-5 w-5 mr-3" />
                                        <span>Check Attendance</span>
                                    </div>
                                    <ExternalLink className="h-4 w-4" />
                                </Link>
                                <Link
                                    to={`/performance/new?employee=${employee.id}`}
                                    className="flex items-center justify-between p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors duration-200"
                                >
                                    <div className="flex items-center">
                                        <Target className="h-5 w-5 mr-3" />
                                        <span>Add Performance Review</span>
                                    </div>
                                    <ExternalLink className="h-4 w-4" />
                                </Link>
                                <Link
                                    to={`/tasks/new?assignee=${employee.id}`}
                                    className="flex items-center justify-between p-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors duration-200"
                                >
                                    <div className="flex items-center">
                                        <FileText className="h-5 w-5 mr-3" />
                                        <span>Assign Task</span>
                                    </div>
                                    <ExternalLink className="h-4 w-4" />
                                </Link>
                                <button className="flex items-center justify-between w-full p-3 bg-yellow-50 text-yellow-700 rounded-lg hover:bg-yellow-100 transition-colors duration-200">
                                    <div className="flex items-center">
                                        <MessageCircle className="h-5 w-5 mr-3" />
                                        <span>Send Message</span>
                                    </div>
                                    <ExternalLink className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        {/* Emergency Contact (if available) */}
                        <div className="bg-white rounded-xl shadow-sm p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Emergency Contact</h3>
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Name</label>
                                    <p className="text-gray-800">Jane Doe</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Relationship</label>
                                    <p className="text-gray-800">Spouse</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Phone</label>
                                    <p className="text-gray-800 flex items-center">
                                        <PhoneCall className="h-4 w-4 mr-2 text-gray-400" />
                                        +1 (555) 987-6543
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="bg-white rounded-xl shadow-sm p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h3>
                            <div className="space-y-3">
                                <div className="flex items-start">
                                    <div className="h-2 w-2 bg-green-500 rounded-full mt-2 mr-3"></div>
                                    <div>
                                        <p className="text-sm text-gray-800">Completed performance review</p>
                                        <p className="text-xs text-gray-500">2 hours ago</p>
                                    </div>
                                </div>
                                <div className="flex items-start">
                                    <div className="h-2 w-2 bg-blue-500 rounded-full mt-2 mr-3"></div>
                                    <div>
                                        <p className="text-sm text-gray-800">Submitted timesheet</p>
                                        <p className="text-xs text-gray-500">Yesterday</p>
                                    </div>
                                </div>
                                <div className="flex items-start">
                                    <div className="h-2 w-2 bg-purple-500 rounded-full mt-2 mr-3"></div>
                                    <div>
                                        <p className="text-sm text-gray-800">Completed training module</p>
                                        <p className="text-xs text-gray-500">3 days ago</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Performance Tab */}
            {activeTab === 'performance' && (
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-semibold text-gray-800">Performance History</h3>
                        <Link
                            to={`/performance/new?employee=${employee.id}`}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center"
                        >
                            <Target className="h-4 w-4 mr-2" />
                            New Review
                        </Link>
                    </div>

                    {performanceData.length > 0 ? (
                        <div className="space-y-6">
                            {performanceData.map((review) => (
                                <div key={review.id} className="border border-gray-200 rounded-lg p-6 hover:bg-gray-50 transition-colors duration-200">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h4 className="font-semibold text-gray-800">{review.reviewPeriod}</h4>
                                            <p className="text-sm text-gray-600">Reviewed by {review.reviewerName}</p>
                                        </div>
                                        <div className="flex items-center">
                                            <div className="flex items-center mr-4">
                                                <Star className="h-5 w-5 text-yellow-400 fill-current mr-1" />
                                                <span className="font-bold text-gray-800">{review.overallRating?.toFixed(1)}/5.0</span>
                                            </div>
                                            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${review.reviewStatus === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                                    review.reviewStatus === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                                                        'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {review.reviewStatus}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                                        <div>
                                            <label className="text-xs text-gray-500">Quality of Work</label>
                                            <div className="flex items-center">
                                                <div className="w-24 bg-gray-200 rounded-full h-2 mr-2">
                                                    <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${(review.qualityOfWork / 5) * 100}%` }}></div>
                                                </div>
                                                <span className="font-medium">{review.qualityOfWork?.toFixed(1)}</span>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-xs text-gray-500">Productivity</label>
                                            <div className="flex items-center">
                                                <div className="w-24 bg-gray-200 rounded-full h-2 mr-2">
                                                    <div className="bg-green-600 h-2 rounded-full" style={{ width: `${(review.productivity / 5) * 100}%` }}></div>
                                                </div>
                                                <span className="font-medium">{review.productivity?.toFixed(1)}</span>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-xs text-gray-500">Teamwork</label>
                                            <div className="flex items-center">
                                                <div className="w-24 bg-gray-200 rounded-full h-2 mr-2">
                                                    <div className="bg-purple-600 h-2 rounded-full" style={{ width: `${(review.teamwork / 5) * 100}%` }}></div>
                                                </div>
                                                <span className="font-medium">{review.teamwork?.toFixed(1)}</span>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-xs text-gray-500">Communication</label>
                                            <div className="flex items-center">
                                                <div className="w-24 bg-gray-200 rounded-full h-2 mr-2">
                                                    <div className="bg-orange-600 h-2 rounded-full" style={{ width: `${(review.communication / 5) * 100}%` }}></div>
                                                </div>
                                                <span className="font-medium">{review.communication?.toFixed(1)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {review.strengths && (
                                        <div className="mb-3">
                                            <label className="text-sm font-medium text-gray-700 mb-1">Strengths</label>
                                            <p className="text-gray-600 text-sm">{review.strengths}</p>
                                        </div>
                                    )}

                                    <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                                        <span className="text-sm text-gray-500">
                                            {formatDate(review.reviewDate)}
                                        </span>
                                        <Link
                                            to={`/performance/${review.id}`}
                                            className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
                                        >
                                            View Details
                                            <ExternalLink className="h-3 w-3 ml-1" />
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <Target className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                            <h4 className="text-lg font-medium text-gray-700 mb-2">No performance reviews</h4>
                            <p className="text-gray-500">No performance reviews have been conducted for this employee yet.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Attendance Tab */}
            {activeTab === 'attendance' && (
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-6">Attendance Record</h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className="bg-blue-50 rounded-xl p-6">
                            <div className="flex items-center mb-4">
                                <Clock className="h-8 w-8 text-blue-600 mr-3" />
                                <div>
                                    <div className="text-2xl font-bold text-gray-800">96%</div>
                                    <div className="text-sm text-gray-600">Attendance Rate</div>
                                </div>
                            </div>
                            <div className="text-sm text-green-600">+2% from last month</div>
                        </div>

                        <div className="bg-green-50 rounded-xl p-6">
                            <div className="flex items-center mb-4">
                                <CheckCircle className="h-8 w-8 text-green-600 mr-3" />
                                <div>
                                    <div className="text-2xl font-bold text-gray-800">18</div>
                                    <div className="text-sm text-gray-600">Days Present</div>
                                </div>
                            </div>
                            <div className="text-sm text-gray-600">This month</div>
                        </div>

                        <div className="bg-yellow-50 rounded-xl p-6">
                            <div className="flex items-center mb-4">
                                <AlertCircle className="h-8 w-8 text-yellow-600 mr-3" />
                                <div>
                                    <div className="text-2xl font-bold text-gray-800">2</div>
                                    <div className="text-sm text-gray-600">Absences</div>
                                </div>
                            </div>
                            <div className="text-sm text-gray-600">This month</div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead>
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check In</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check Out</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hours</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {[...Array(10)].map((_, i) => (
                                    <tr key={i} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {new Date(Date.now() - i * 24 * 60 * 60 * 1000).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">09:15 AM</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">05:30 PM</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">8.25</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                Present
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Payroll Tab */}
            {activeTab === 'payroll' && (
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-semibold text-gray-800">Payroll Information</h3>
                        <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center">
                            <CreditCard className="h-4 w-4 mr-2" />
                            Process Payment
                        </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                        <div className="bg-white border border-gray-200 rounded-xl p-6">
                            <h4 className="font-medium text-gray-700 mb-4">Salary Details</h4>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Base Salary</span>
                                    <span className="font-medium">{formatCurrency(employee.salary)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Monthly</span>
                                    <span className="font-medium">{formatCurrency(employee.salary / 12)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Bi-weekly</span>
                                    <span className="font-medium">{formatCurrency(employee.salary / 26)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white border border-gray-200 rounded-xl p-6">
                            <h4 className="font-medium text-gray-700 mb-4">Recent Payments</h4>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <div className="font-medium">March 2024</div>
                                        <div className="text-sm text-gray-500">Paid on Mar 31</div>
                                    </div>
                                    <div className="text-green-600 font-medium">{formatCurrency(employee.salary / 12)}</div>
                                </div>
                                <div className="flex justify-between items-center">
                                    <div>
                                        <div className="font-medium">February 2024</div>
                                        <div className="text-sm text-gray-500">Paid on Feb 28</div>
                                    </div>
                                    <div className="text-green-600 font-medium">{formatCurrency(employee.salary / 12)}</div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white border border-gray-200 rounded-xl p-6">
                            <h4 className="font-medium text-gray-700 mb-4">Tax Information</h4>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Federal Tax</span>
                                    <span className="font-medium">{formatCurrency((employee.salary * 0.22) / 12)}/mo</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">State Tax</span>
                                    <span className="font-medium">{formatCurrency((employee.salary * 0.05) / 12)}/mo</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Social Security</span>
                                    <span className="font-medium">{formatCurrency((employee.salary * 0.062) / 12)}/mo</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead>
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pay Period</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Gross Pay</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Deductions</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Net Pay</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {[...Array(6)].map((_, i) => (
                                    <tr key={i} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {['January', 'February', 'March', 'April', 'May', 'June'][i]} 2024
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {new Date(2024, i, 28).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {formatCurrency(employee.salary / 12)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {formatCurrency((employee.salary * 0.29) / 12)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                                            {formatCurrency((employee.salary * 0.71) / 12)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                Paid
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <button className="text-blue-600 hover:text-blue-900">View Payslip</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Tasks Tab */}
            {activeTab === 'tasks' && (
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-semibold text-gray-800">Assigned Tasks</h3>
                        <Link
                            to={`/tasks/new?assignee=${employee.id}`}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center"
                        >
                            <FileText className="h-4 w-4 mr-2" />
                            Assign Task
                        </Link>
                    </div>

                    {tasksData.length > 0 ? (
                        <div className="space-y-4">
                            {tasksData.map((task) => (
                                <div key={task.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors duration-200">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center">
                                            <div className={`h-2 w-2 rounded-full mr-3 ${task.priority === 'HIGH' ? 'bg-red-500' :
                                                    task.priority === 'MEDIUM' ? 'bg-yellow-500' : 'bg-green-500'
                                                }`}></div>
                                            <h4 className="font-semibold text-gray-800">{task.title}</h4>
                                        </div>
                                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${task.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                                task.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                                                    'bg-gray-100 text-gray-800'
                                            }`}>
                                            {task.status}
                                        </span>
                                    </div>

                                    <p className="text-sm text-gray-600 mb-4">{task.description}</p>

                                    <div className="flex justify-between items-center text-sm text-gray-500">
                                        <div className="flex items-center space-x-4">
                                            <span>Due: {formatDate(task.dueDate)}</span>
                                            <span>Priority: {task.priority}</span>
                                        </div>
                                        <div className="flex items-center">
                                            <span className="mr-4">Progress:</span>
                                            <div className="w-32 bg-gray-200 rounded-full h-2">
                                                <div
                                                    className="bg-blue-600 h-2 rounded-full"
                                                    style={{ width: `${task.progress || 0}%` }}
                                                ></div>
                                            </div>
                                            <span className="ml-2 font-medium">{task.progress || 0}%</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                            <h4 className="text-lg font-medium text-gray-700 mb-2">No tasks assigned</h4>
                            <p className="text-gray-500">This employee has no assigned tasks at the moment.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Additional Information */}
            <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                <div className="flex items-start">
                    <AlertCircle className="h-5 w-5 text-yellow-600 mr-3 flex-shrink-0 mt-0.5" />
                    <div>
                        <h3 className="font-semibold text-yellow-800 mb-2">Important Information</h3>
                        <ul className="text-yellow-700 text-sm space-y-1">
                            <li>• This employee record contains sensitive personal information</li>
                            <li>• Ensure compliance with data protection regulations when accessing this information</li>
                            <li>• Contact HR department for any updates to employment status</li>
                            <li>• All changes to employee records are logged and audited</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmployeeDetail;