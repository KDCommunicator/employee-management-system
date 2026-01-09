import { Calendar, CheckCircle, Clock, TrendingUp, Users, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { attendanceAPI } from '../../api/attendance';

const AttendanceDashboard = () => {
    const [stats, setStats] = useState({
        totalEmployees: 0,
        presentToday: 0,
        absentToday: 0,
        lateToday: 0,
        averageHours: 0,
    });
    const [recentAttendance, setRecentAttendance] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAttendanceData();
    }, []);

    const fetchAttendanceData = async () => {
        try {
            setLoading(true);
            const todayData = await attendanceAPI.getTodayAttendance();

            // Calculate stats from today's data
            const present = todayData.filter(att => att.status === 'PRESENT').length;
            const absent = todayData.filter(att => att.status === 'ABSENT').length;
            const late = todayData.filter(att => att.lateMinutes > 0).length;
            const avgHours = todayData.reduce((sum, att) => sum + (att.hoursWorked || 0), 0) / todayData.length;

            setStats({
                totalEmployees: todayData.length,
                presentToday: present,
                absentToday: absent,
                lateToday: late,
                averageHours: avgHours.toFixed(1),
            });

            setRecentAttendance(todayData.slice(0, 5));
        } catch (error) {
            console.error('Error fetching attendance data:', error);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        {
            title: 'Total Employees',
            value: stats.totalEmployees,
            icon: <Users className="h-6 w-6 text-blue-600" />,
            color: 'bg-blue-50',
            change: '+2 this week',
        },
        {
            title: 'Present Today',
            value: stats.presentToday,
            icon: <CheckCircle className="h-6 w-6 text-green-600" />,
            color: 'bg-green-50',
            change: `${((stats.presentToday / stats.totalEmployees) * 100).toFixed(0)}% attendance`,
        },
        {
            title: 'Absent Today',
            value: stats.absentToday,
            icon: <XCircle className="h-6 w-6 text-red-600" />,
            color: 'bg-red-50',
            change: `${((stats.absentToday / stats.totalEmployees) * 100).toFixed(0)}% absent`,
        },
        {
            title: 'Avg Hours Worked',
            value: stats.averageHours,
            icon: <Clock className="h-6 w-6 text-purple-600" />,
            color: 'bg-purple-50',
            change: 'Last week: 8.2h',
        },
    ];

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div>
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Attendance Dashboard</h1>
                    <p className="text-gray-600">Monitor and manage employee attendance</p>
                </div>
                <div className="flex space-x-3 mt-4 md:mt-0">
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200">
                        Mark Attendance
                    </button>
                    <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                        Generate Report
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statCards.map((stat, index) => (
                    <div key={index} className={`${stat.color} rounded-2xl p-6 shadow-sm`}>
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                                <p className="text-2xl font-bold mt-2">{stat.value}</p>
                                <div className="flex items-center mt-2">
                                    <TrendingUp className="h-4 w-4 mr-1 text-green-500" />
                                    <span className="text-sm font-medium text-green-600">{stat.change}</span>
                                </div>
                            </div>
                            <div className="p-3 rounded-full bg-white">
                                {stat.icon}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent Attendance */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-semibold text-gray-800">Today's Attendance</h2>
                    <Calendar className="h-5 w-5 text-gray-400" />
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead>
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Employee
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
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Late
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {recentAttendance.map((attendance) => (
                                <tr key={attendance.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                                                <span className="text-sm font-bold text-blue-600">
                                                    {attendance.employeeName?.charAt(0) || 'E'}
                                                </span>
                                            </div>
                                            <div className="ml-3">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {attendance.employeeName || `Employee ${attendance.employeeId}`}
                                                </div>
                                                <div className="text-sm text-gray-500">{attendance.employeeId}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {attendance.checkIn || '--:--'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {attendance.checkOut || '--:--'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {attendance.hoursWorked ? `${attendance.hoursWorked}h` : '--'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${attendance.status === 'PRESENT'
                                                ? 'bg-green-100 text-green-800'
                                                : attendance.status === 'ABSENT'
                                                    ? 'bg-red-100 text-red-800'
                                                    : attendance.status === 'LATE'
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-gray-100 text-gray-800'
                                            }`}>
                                            {attendance.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {attendance.lateMinutes ? `${attendance.lateMinutes}m` : '--'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {recentAttendance.length === 0 && (
                    <div className="text-center py-8">
                        <Clock className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                        <p className="text-gray-500">No attendance records for today</p>
                    </div>
                )}
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Mark Attendance</h3>
                    <p className="text-gray-600 mb-4">Manually mark attendance for employees</p>
                    <button className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200">
                        Mark Now
                    </button>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Attendance Reports</h3>
                    <p className="text-gray-600 mb-4">Generate attendance reports for any period</p>
                    <button className="w-full py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                        Generate Report
                    </button>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Leave Management</h3>
                    <p className="text-gray-600 mb-4">View and manage leave requests</p>
                    <button className="w-full py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                        Manage Leaves
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AttendanceDashboard;