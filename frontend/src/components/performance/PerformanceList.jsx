import { Download, Edit, Eye, Filter, Star, Target, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { performanceAPI } from '../../api/performance';

const PerformanceList = () => {
    const [reviews, setReviews] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        employeeId: 'all',
        status: 'all',
        period: 'all',
        minRating: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [reviewsData, employeesData] = await Promise.all([
                performanceAPI.getAll(),
                employeesAPI.getAll()
            ]);
            setReviews(reviewsData);
            setEmployees(employeesData);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getEmployeeName = (employeeId) => {
        const employee = employees.find(emp => emp.employeeId === employeeId);
        return employee ? `${employee.firstName} ${employee.lastName}` : employeeId;
    };

    const getStatusBadge = (status) => {
        const config = {
            'PENDING': { color: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
            'IN_PROGRESS': { color: 'bg-blue-100 text-blue-800', label: 'In Progress' },
            'COMPLETED': { color: 'bg-green-100 text-green-800', label: 'Completed' },
            'APPROVED': { color: 'bg-purple-100 text-purple-800', label: 'Approved' },
        };

        return (
            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${config[status]?.color || 'bg-gray-100 text-gray-800'}`}>
                {config[status]?.label || status}
            </span>
        );
    };

    const getRatingStars = (rating) => {
        if (!rating) return null;

        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;

        for (let i = 0; i < 5; i++) {
            if (i < fullStars) {
                stars.push(<Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />);
            } else if (i === fullStars && hasHalfStar) {
                stars.push(<Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />);
            } else {
                stars.push(<Star key={i} className="h-4 w-4 text-gray-300" />);
            }
        }

        return (
            <div className="flex items-center">
                <div className="flex">{stars}</div>
                <span className="ml-2 text-sm font-medium">{rating.toFixed(1)}</span>
            </div>
        );
    };

    const filteredReviews = reviews.filter(review => {
        if (filters.employeeId !== 'all' && review.employeeId !== filters.employeeId) return false;
        if (filters.status !== 'all' && review.reviewStatus !== filters.status) return false;
        if (filters.period !== 'all' && review.reviewPeriod !== filters.period) return false;
        if (filters.minRating && (!review.overallRating || review.overallRating < parseFloat(filters.minRating))) return false;
        return true;
    });

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Performance Reviews</h1>
                    <p className="text-gray-600">Manage and track employee performance evaluations</p>
                </div>
                <Link
                    to="/performance/new"
                    className="mt-4 md:mt-0 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center"
                >
                    <Target className="h-5 w-5 mr-2" />
                    New Review
                </Link>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Filters</h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Employee
                        </label>
                        <select
                            value={filters.employeeId}
                            onChange={(e) => setFilters({ ...filters, employeeId: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Employees</option>
                            {employees.map(emp => (
                                <option key={emp.employeeId} value={emp.employeeId}>
                                    {emp.firstName} {emp.lastName}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Status
                        </label>
                        <select
                            value={filters.status}
                            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Status</option>
                            <option value="PENDING">Pending</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="APPROVED">Approved</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Period
                        </label>
                        <select
                            value={filters.period}
                            onChange={(e) => setFilters({ ...filters, period: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Periods</option>
                            <option value="Q1">Q1</option>
                            <option value="Q2">Q2</option>
                            <option value="Q3">Q3</option>
                            <option value="Q4">Q4</option>
                            <option value="ANNUAL">Annual</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Min Rating
                        </label>
                        <select
                            value={filters.minRating}
                            onChange={(e) => setFilters({ ...filters, minRating: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">Any Rating</option>
                            <option value="4.5">4.5+ Stars</option>
                            <option value="4.0">4.0+ Stars</option>
                            <option value="3.5">3.5+ Stars</option>
                            <option value="3.0">3.0+ Stars</option>
                        </select>
                    </div>
                </div>

                <div className="flex justify-end mt-4">
                    <button
                        onClick={() => setFilters({ employeeId: 'all', status: 'all', period: 'all', minRating: '' })}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 flex items-center"
                    >
                        <Filter className="h-4 w-4 mr-2" />
                        Clear Filters
                    </button>
                </div>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex items-center">
                        <Target className="h-5 w-5 text-blue-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Total Reviews</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">{reviews.length}</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex items-center">
                        <TrendingUp className="h-5 w-5 text-green-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Avg Rating</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">
                        {reviews.length > 0
                            ? (reviews.reduce((sum, r) => sum + (r.overallRating || 0), 0) / reviews.length).toFixed(1)
                            : '0.0'}
                    </p>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex items-center">
                        <Star className="h-5 w-5 text-yellow-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Completed</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">
                        {reviews.filter(r => r.reviewStatus === 'COMPLETED').length}
                    </p>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex items-center">
                        <Target className="h-5 w-5 text-red-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Pending</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">
                        {reviews.filter(r => r.reviewStatus === 'PENDING').length}
                    </p>
                </div>
            </div>

            {/* Performance Reviews Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Employee
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Review Period
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Rating
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Reviewer
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Date
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredReviews.map((review) => (
                                <tr key={review.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                                                <span className="text-sm font-bold text-blue-600">
                                                    {getEmployeeName(review.employeeId).charAt(0)}
                                                </span>
                                            </div>
                                            <div className="ml-3">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {getEmployeeName(review.employeeId)}
                                                </div>
                                                <div className="text-sm text-gray-500">{review.employeeId}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900">{review.reviewPeriod}</div>
                                        <div className="text-sm text-gray-500">{review.reviewDate}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {getRatingStars(review.overallRating)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {review.reviewerName || 'Not assigned'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {getStatusBadge(review.reviewStatus)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {new Date(review.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex space-x-2">
                                            <Link
                                                to={`/performance/${review.id}`}
                                                className="text-blue-600 hover:text-blue-900 p-1"
                                                title="View Details"
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Link>
                                            <Link
                                                to={`/performance/${review.id}/edit`}
                                                className="text-green-600 hover:text-green-900 p-1"
                                                title="Edit"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Link>
                                            <button
                                                className="text-gray-600 hover:text-gray-900 p-1"
                                                title="Download Report"
                                            >
                                                <Download className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredReviews.length === 0 && (
                    <div className="text-center py-12">
                        <Target className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                        <h3 className="text-lg font-medium text-gray-700 mb-2">No performance reviews found</h3>
                        <p className="text-gray-500">Try adjusting your filters or create a new review.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PerformanceList;