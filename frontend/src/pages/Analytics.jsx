import { BarChart3, Calendar, DollarSign, Download, Printer, TrendingUp, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { analyticsAPI } from '../api/analytics';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { AttendanceChart, DepartmentChart, PerformanceChart, RevenueChart } from '../components/dashboard/Charts';

const AnalyticsPage = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [analyticsData, setAnalyticsData] = useState({
        attendance: [],
        performance: [],
        departments: [],
        revenue: []
    });
    const [dateRange, setDateRange] = useState('month');
    const [departmentFilter, setDepartmentFilter] = useState('all');

    useEffect(() => {
        fetchAnalyticsData();
    }, [dateRange, departmentFilter]);

    const fetchAnalyticsData = async () => {
        try {
            setLoading(true);
            setError(null);

            const data = await analyticsAPI.getAnalytics({
                dateRange,
                department: departmentFilter !== 'all' ? departmentFilter : undefined
            });

            // Check if we're using mock data
            if (data.isMockData) {
                setError('Using demo data. Start backend server for real-time analytics.');
                setUsingMockData(true);
            } else {
                setUsingMockData(false);
            }

            // Ensure revenue data has proper structure
            const safeRevenueData = data.revenue?.map(item => ({
                month: item.month || '',
                revenue: item.revenue || 0,
                expenses: item.expenses || 0,
                profit: item.profit || (item.revenue || 0) - (item.expenses || 0)
            })) || [];

            setAnalyticsData({
                ...data,
                revenue: safeRevenueData
            });

        } catch (error) {
            console.error('Error fetching analytics:', error);
            setError('Failed to load analytics data. Showing demo data.');
            setUsingMockData(true);

            // Set safe fallback data
            setAnalyticsData({
                attendance: [],
                performance: [],
                departments: [],
                revenue: [],
                dashboard: {}
            });
        } finally {
            setLoading(false);
        }
    };

    // Mock data generators for development
    const generateMockAttendanceData = () => {
        return Array.from({ length: 30 }, (_, i) => ({
            date: `Day ${i + 1}`,
            present: Math.floor(Math.random() * 100) + 70,
            total: 145
        }));
    };

    const generateMockPerformanceData = () => {
        return ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance'].map(dept => ({
            department: dept,
            score: Math.floor(Math.random() * 30) + 70
        }));
    };

    const generateMockDepartmentData = () => {
        return [
            { department: 'Engineering', count: 45 },
            { department: 'Sales', count: 35 },
            { department: 'Marketing', count: 25 },
            { department: 'HR', count: 15 },
            { department: 'Finance', count: 25 }
        ];
    };

    const generateMockRevenueData = () => {
        return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map(month => ({
            month,
            revenue: Math.floor(Math.random() * 100000) + 50000
        }));
    };

    const handleExportReport = () => {
        // Create CSV content
        const csvContent = "data:text/csv;charset=utf-8,"
            + "Category,Value\n"
            + `Total Employees,145\n`
            + `Attendance Rate,92%\n`
            + `Average Salary,$4,850\n`
            + `Productivity,88%`;

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "analytics_report.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handlePrint = () => {
        window.print();
    };

    if (loading && !analyticsData.attendance.length) {
        return <LoadingSpinner />;
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-6">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800">Analytics Dashboard</h1>
                <p className="text-gray-600">Comprehensive insights and performance metrics</p>
                {error && (
                    <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <p className="text-yellow-800">{error}</p>
                        <p className="text-sm text-yellow-600 mt-1">
                            Currently showing demo data. Start the backend server to see real data.
                        </p>
                    </div>
                )}
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center space-x-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Date Range
                            </label>
                            <select
                                value={dateRange}
                                onChange={(e) => setDateRange(e.target.value)}
                                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="week">Last Week</option>
                                <option value="month">Last Month</option>
                                <option value="quarter">Last Quarter</option>
                                <option value="year">Last Year</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Department
                            </label>
                            <select
                                value={departmentFilter}
                                onChange={(e) => setDepartmentFilter(e.target.value)}
                                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="all">All Departments</option>
                                <option value="engineering">Engineering</option>
                                <option value="sales">Sales</option>
                                <option value="marketing">Marketing</option>
                                <option value="hr">Human Resources</option>
                                <option value="finance">Finance</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex space-x-3">
                        <button
                            onClick={handleExportReport}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center"
                        >
                            <Download className="h-4 w-4 mr-2" />
                            Export Report
                        </button>
                        <button
                            onClick={handlePrint}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center"
                        >
                            <Printer className="h-4 w-4 mr-2" />
                            Print
                        </button>
                        <button
                            onClick={fetchAnalyticsData}
                            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors duration-200 flex items-center"
                        >
                            Refresh Data
                        </button>
                    </div>
                </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex items-center">
                        <Users className="h-8 w-8 text-blue-600 mr-3" />
                        <div>
                            <div className="text-sm text-gray-600">Total Employees</div>
                            <div className="text-2xl font-bold text-gray-800">145</div>
                        </div>
                    </div>
                    <div className="mt-4 text-sm text-green-600 flex items-center">
                        <TrendingUp className="h-4 w-4 mr-1" />
                        +12% from last month
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex items-center">
                        <Calendar className="h-8 w-8 text-green-600 mr-3" />
                        <div>
                            <div className="text-sm text-gray-600">Attendance Rate</div>
                            <div className="text-2xl font-bold text-gray-800">92%</div>
                        </div>
                    </div>
                    <div className="mt-4 text-sm text-green-600 flex items-center">
                        <TrendingUp className="h-4 w-4 mr-1" />
                        +2% from last month
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex items-center">
                        <DollarSign className="h-8 w-8 text-purple-600 mr-3" />
                        <div>
                            <div className="text-sm text-gray-600">Avg. Salary</div>
                            <div className="text-2xl font-bold text-gray-800">$4,850</div>
                        </div>
                    </div>
                    <div className="mt-4 text-sm text-green-600 flex items-center">
                        <TrendingUp className="h-4 w-4 mr-1" />
                        +5% from last quarter
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex items-center">
                        <BarChart3 className="h-8 w-8 text-orange-600 mr-3" />
                        <div>
                            <div className="text-sm text-gray-600">Productivity</div>
                            <div className="text-2xl font-bold text-gray-800">88%</div>
                        </div>
                    </div>
                    <div className="mt-4 text-sm text-green-600 flex items-center">
                        <TrendingUp className="h-4 w-4 mr-1" />
                        +3% from last month
                    </div>
                </div>
            </div>

            {/* Charts Grid - With fallback */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <AttendanceChart data={analyticsData.attendance} />
                <PerformanceChart data={analyticsData.performance} />
                <DepartmentChart data={analyticsData.departments} />
                <RevenueChart data={analyticsData.revenue} />
            </div>

            {/* Additional Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="font-semibold text-gray-800 mb-4">Training Completion</h3>
                    <div className="text-center">
                        <div className="text-4xl font-bold text-blue-600 mb-2">78%</div>
                        <p className="text-gray-600">Average training completion rate</p>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="font-semibold text-gray-800 mb-4">Employee Satisfaction</h3>
                    <div className="text-center">
                        <div className="text-4xl font-bold text-green-600 mb-2">4.2</div>
                        <p className="text-gray-600">Out of 5.0 average rating</p>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="font-semibold text-gray-800 mb-4">Turnover Rate</h3>
                    <div className="text-center">
                        <div className="text-4xl font-bold text-red-600 mb-2">8.5%</div>
                        <p className="text-gray-600">Annual employee turnover</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsPage;