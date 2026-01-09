import { Calendar, Download, Filter, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';

const AttendanceReport = () => {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reportData, setReportData] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Set default date range (last 30 days)
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 30);

        setStartDate(start.toISOString().split('T')[0]);
        setEndDate(end.toISOString().split('T')[0]);
    }, []);

    const generateReport = async () => {
        if (!startDate || !endDate) {
            alert('Please select date range');
            return;
        }

        try {
            setLoading(true);
            // For now, simulate data
            const mockData = {
                summary: {
                    totalDays: 30,
                    workingDays: 22,
                    presentDays: 20,
                    absentDays: 2,
                    leaveDays: 0,
                    averageHours: 8.5,
                    attendanceRate: 90.9,
                },
                dailyData: Array.from({ length: 30 }, (_, i) => {
                    const date = new Date();
                    date.setDate(date.getDate() - (29 - i));
                    return {
                        date: date.toISOString().split('T')[0],
                        status: ['PRESENT', 'PRESENT', 'ABSENT', 'PRESENT', 'LATE'][Math.floor(Math.random() * 5)],
                        checkIn: '09:0' + (Math.floor(Math.random() * 5)),
                        checkOut: '18:0' + (Math.floor(Math.random() * 5)),
                        hoursWorked: 8 + Math.random(),
                        lateMinutes: Math.random() > 0.7 ? Math.floor(Math.random() * 60) : 0,
                    };
                }),
                departmentStats: [
                    { department: 'Engineering', present: 45, absent: 2, late: 3 },
                    { department: 'Marketing', present: 22, absent: 1, late: 0 },
                    { department: 'Sales', present: 38, absent: 1, late: 2 },
                    { department: 'HR', present: 12, absent: 0, late: 0 },
                    { department: 'Finance', present: 18, absent: 0, late: 1 },
                ],
            };

            setReportData(mockData);
        } catch (error) {
            console.error('Error generating report:', error);
        } finally {
            setLoading(false);
        }
    };

    const exportReport = () => {
        if (!reportData) return;

        // Create CSV content
        const headers = ['Date', 'Status', 'Check-in', 'Check-out', 'Hours Worked', 'Late Minutes'];
        const csvContent = [
            headers.join(','),
            ...reportData.dailyData.map(row => [
                row.date,
                row.status,
                row.checkIn,
                row.checkOut,
                row.hoursWorked.toFixed(2),
                row.lateMinutes,
            ].join(','))
        ].join('\n');

        // Create download link
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `attendance-report-${startDate}-to-${endDate}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    };

    return (
        <div>
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Attendance Reports</h1>
                    <p className="text-gray-600">Generate and analyze attendance reports</p>
                </div>
                <button
                    onClick={exportReport}
                    disabled={!reportData}
                    className="mt-4 md:mt-0 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                    <Download className="h-5 w-5 mr-2" />
                    Export Report
                </button>
            </div>

            {/* Date Range Selector */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Select Date Range</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Start Date
                        </label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            End Date
                        </label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div className="flex items-end">
                        <button
                            onClick={generateReport}
                            disabled={loading}
                            className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                        >
                            {loading ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <Filter className="h-5 w-5 mr-2" />
                                    Generate Report
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {reportData && (
                <>
                    {/* Summary Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
                        <div className="bg-white rounded-xl shadow-sm p-6">
                            <div className="flex items-center">
                                <Calendar className="h-5 w-5 text-blue-600 mr-2" />
                                <span className="text-sm font-medium text-gray-600">Working Days</span>
                            </div>
                            <p className="text-2xl font-bold mt-2">{reportData.summary.workingDays}</p>
                            <p className="text-sm text-gray-500">Out of {reportData.summary.totalDays} days</p>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm p-6">
                            <div className="flex items-center">
                                <TrendingUp className="h-5 w-5 text-green-600 mr-2" />
                                <span className="text-sm font-medium text-gray-600">Attendance Rate</span>
                            </div>
                            <p className="text-2xl font-bold mt-2">{reportData.summary.attendanceRate}%</p>
                            <p className="text-sm text-gray-500">{reportData.summary.presentDays} present days</p>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm p-6">
                            <div className="flex items-center">
                                <Calendar className="h-5 w-5 text-red-600 mr-2" />
                                <span className="text-sm font-medium text-gray-600">Absent Days</span>
                            </div>
                            <p className="text-2xl font-bold mt-2">{reportData.summary.absentDays}</p>
                            <p className="text-sm text-gray-500">{reportData.summary.leaveDays} leave days</p>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm p-6">
                            <div className="flex items-center">
                                <TrendingUp className="h-5 w-5 text-purple-600 mr-2" />
                                <span className="text-sm font-medium text-gray-600">Avg Hours/Day</span>
                            </div>
                            <p className="text-2xl font-bold mt-2">{reportData.summary.averageHours}h</p>
                            <p className="text-sm text-gray-500">Per working day</p>
                        </div>
                    </div>

                    {/* Department Stats */}
                    <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Department-wise Attendance</h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead>
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Department
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Present
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Absent
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Late
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Attendance Rate
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {reportData.departmentStats.map((dept, index) => {
                                        const total = dept.present + dept.absent;
                                        const rate = total > 0 ? ((dept.present / total) * 100).toFixed(1) : 0;

                                        return (
                                            <tr key={index} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    {dept.department}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {dept.present}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {dept.absent}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {dept.late}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="w-full bg-gray-200 rounded-full h-2 mr-3">
                                                            <div
                                                                className="bg-green-600 h-2 rounded-full"
                                                                style={{ width: `${rate}%` }}
                                                            ></div>
                                                        </div>
                                                        <span className="text-sm font-medium">{rate}%</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Daily Attendance */}
                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Daily Attendance Details</h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead>
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Date
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Day
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Check-in
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Check-out
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Hours
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Late
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {reportData.dailyData.map((day, index) => {
                                        const date = new Date(day.date);
                                        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });

                                        return (
                                            <tr key={index} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {date.toLocaleDateString('en-US')}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {dayName}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${day.status === 'PRESENT'
                                                            ? 'bg-green-100 text-green-800'
                                                            : day.status === 'ABSENT'
                                                                ? 'bg-red-100 text-red-800'
                                                                : 'bg-yellow-100 text-yellow-800'
                                                        }`}>
                                                        {day.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {day.checkIn || '--:--'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {day.checkOut || '--:--'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {day.hoursWorked ? `${day.hoursWorked.toFixed(1)}h` : '--'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {day.lateMinutes ? `${day.lateMinutes}m` : '--'}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default AttendanceReport;