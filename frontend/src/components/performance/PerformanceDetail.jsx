import {
    Calendar,
    ChevronLeft,
    Download,
    Edit,
    Mail,
    Printer,
    Star,
    Target,
    Users
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { performanceAPI } from '../../api/performance';
import LoadingSpinner from '../common/LoadingSpinner';

const PerformanceDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [review, setReview] = useState(null);
    const [employee, setEmployee] = useState(null);
    const [reviewer, setReviewer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        fetchReview();
    }, [id]);

    const fetchReview = async () => {
        try {
            setLoading(true);
            const data = await performanceAPI.getById(id);
            setReview(data);

            // Fetch employee and reviewer details
            const [employeesData] = await Promise.all([
                employeesAPI.getAll()
            ]);

            const emp = employeesData.find(e => e.employeeId === data.employeeId);
            const rev = employeesData.find(e => e.employeeId === data.reviewerId);

            setEmployee(emp);
            setReviewer(rev);
        } catch (error) {
            console.error('Error fetching review:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const config = {
            'PENDING': { color: 'bg-yellow-100 text-yellow-800', icon: '⏳' },
            'IN_PROGRESS': { color: 'bg-blue-100 text-blue-800', icon: '▶️' },
            'COMPLETED': { color: 'bg-green-100 text-green-800', icon: '✅' },
            'APPROVED': { color: 'bg-purple-100 text-purple-800', icon: '🏆' },
        };

        const configItem = config[status] || { color: 'bg-gray-100 text-gray-800', icon: '❓' };

        return (
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${configItem.color}`}>
                <span className="mr-2">{configItem.icon}</span>
                {status.replace('_', ' ')}
            </span>
        );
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

    const getRatingStars = (rating) => {
        if (!rating) return null;

        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;

        for (let i = 0; i < 5; i++) {
            if (i < fullStars) {
                stars.push(<Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />);
            } else if (i === fullStars && hasHalfStar) {
                stars.push(<Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />);
            } else {
                stars.push(<Star key={i} className="h-5 w-5 text-gray-300" />);
            }
        }

        return (
            <div className="flex items-center">
                <div className="flex">{stars}</div>
                <span className="ml-2 text-lg font-bold">{rating.toFixed(1)}/5.0</span>
            </div>
        );
    };

    const ratingCategories = [
        { field: 'qualityOfWork', label: 'Quality of Work' },
        { field: 'productivity', label: 'Productivity' },
        { field: 'attendancePunctuality', label: 'Attendance & Punctuality' },
        { field: 'teamwork', label: 'Teamwork' },
        { field: 'communication', label: 'Communication' },
        { field: 'initiative', label: 'Initiative' },
        { field: 'problemSolving', label: 'Problem Solving' },
        { field: 'adaptability', label: 'Adaptability' },
        { field: 'technicalSkills', label: 'Technical Skills' },
    ];

    const handleSendToEmployee = () => {
        alert('Review will be sent to the employee.');
    };

    const handlePrintReport = () => {
        window.print();
    };

    const handleExportPDF = () => {
        alert('Exporting PDF report...');
    };

    if (loading) {
        return <LoadingSpinner />;
    }

    if (!review) {
        return (
            <div className="text-center py-12">
                <Target className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <h3 className="text-lg font-medium text-gray-700 mb-2">Review not found</h3>
                <p className="text-gray-500 mb-6">The requested performance review does not exist.</p>
                <button
                    onClick={() => navigate('/performance')}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center mx-auto"
                >
                    <ChevronLeft className="h-5 w-5 mr-2" />
                    Back to Performance
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-6">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center mb-4">
                    <button
                        onClick={() => navigate('/performance')}
                        className="mr-4 p-2 rounded-lg hover:bg-gray-100"
                    >
                        <ChevronLeft className="h-5 w-5" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Performance Review</h1>
                        <p className="text-gray-600">Detailed evaluation and feedback</p>
                    </div>
                    <div className="ml-auto flex space-x-3">
                        <button
                            onClick={handleSendToEmployee}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center"
                        >
                            <Mail className="h-4 w-4 mr-2" />
                            Send to Employee
                        </button>
                        <button
                            onClick={handleExportPDF}
                            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200 flex items-center"
                        >
                            <Download className="h-4 w-4 mr-2" />
                            Export PDF
                        </button>
                        <button
                            onClick={handlePrintReport}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center"
                        >
                            <Printer className="h-4 w-4 mr-2" />
                            Print
                        </button>
                        <Link
                            to={`/performance/${id}/edit`}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center"
                        >
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Link>
                    </div>
                </div>

                {/* Quick Info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white rounded-xl shadow-sm p-4">
                        <div className="flex items-center">
                            <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                                <Users className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                                <div className="text-sm text-gray-600">Employee</div>
                                <div className="font-medium text-gray-800">
                                    {employee ? `${employee.firstName} ${employee.lastName}` : 'Unknown'}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm p-4">
                        <div className="flex items-center">
                            <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                                <Calendar className="h-5 w-5 text-green-600" />
                            </div>
                            <div>
                                <div className="text-sm text-gray-600">Review Period</div>
                                <div className="font-medium text-gray-800">{review.reviewPeriod}</div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm p-4">
                        <div className="flex items-center">
                            <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                                <Star className="h-5 w-5 text-purple-600" />
                            </div>
                            <div>
                                <div className="text-sm text-gray-600">Overall Rating</div>
                                <div className="font-medium text-gray-800">{review.overallRating?.toFixed(1)}/5.0</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200 mb-6">
                    <nav className="flex space-x-8">
                        {['overview', 'ratings', 'feedback', 'development', 'history'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`py-3 px-1 font-medium text-sm border-b-2 transition-colors duration-200 ${activeTab === tab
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
            {/* ... (rest of the component from previous code, adapted to your structure) ... */}

        </div>
    );
};

export default PerformanceDetail;