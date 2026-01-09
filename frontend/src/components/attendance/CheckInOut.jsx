import { AlertCircle, CheckCircle, Clock, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { attendanceAPI } from '../../api/attendance';
import { employeesAPI } from '../../api/employees';

const CheckInOut = () => {
    const [employeeId, setEmployeeId] = useState('');
    const [employee, setEmployee] = useState(null);
    const [attendance, setAttendance] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        if (employeeId) {
            checkEmployeeAttendance();
        }
    }, [employeeId]);

    const checkEmployeeAttendance = async () => {
        try {
            setLoading(true);
            const today = new Date().toISOString().split('T')[0];

            // Get employee details
            const empData = await employeesAPI.getById(employeeId);
            setEmployee(empData);

            // Get today's attendance
            const attData = await attendanceAPI.getEmployeeAttendance(employeeId, today);
            if (attData && attData.length > 0) {
                setAttendance(attData[0]);
            } else {
                setAttendance(null);
            }
        } catch (error) {
            setEmployee(null);
            setAttendance(null);
        } finally {
            setLoading(false);
        }
    };

    const handleCheckIn = async () => {
        try {
            setLoading(true);
            const now = new Date();
            const checkInTime = now.toTimeString().split(' ')[0];

            const attendanceData = {
                employeeId,
                date: now.toISOString().split('T')[0],
                checkIn: checkInTime,
                status: 'PRESENT',
                dayOfWeek: now.toLocaleDateString('en-US', { weekday: 'long' }),
            };

            await attendanceAPI.recordAttendance(attendanceData);
            setMessage({ type: 'success', text: 'Checked in successfully!' });
            checkEmployeeAttendance();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to check in. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const handleCheckOut = async () => {
        try {
            setLoading(true);
            const now = new Date();
            const checkOutTime = now.toTimeString().split(' ')[0];

            const updatedAttendance = {
                ...attendance,
                checkOut: checkOutTime,
                hoursWorked: calculateHours(attendance.checkIn, checkOutTime),
            };

            await attendanceAPI.update(attendance.id, updatedAttendance);
            setMessage({ type: 'success', text: 'Checked out successfully!' });
            checkEmployeeAttendance();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to check out. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const calculateHours = (checkIn, checkOut) => {
        if (!checkIn || !checkOut) return 0;

        const [inHour, inMinute] = checkIn.split(':').map(Number);
        const [outHour, outMinute] = checkOut.split(':').map(Number);

        let hours = outHour - inHour;
        let minutes = outMinute - inMinute;

        if (minutes < 0) {
            hours -= 1;
            minutes += 60;
        }

        return hours + (minutes / 60);
    };

    const getCurrentStatus = () => {
        if (!attendance) return 'NOT_CHECKED_IN';
        if (attendance.checkIn && !attendance.checkOut) return 'CHECKED_IN';
        if (attendance.checkIn && attendance.checkOut) return 'CHECKED_OUT';
        return 'ABSENT';
    };

    const status = getCurrentStatus();

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800">Check In / Check Out</h1>
                <p className="text-gray-600">Mark employee attendance for today</p>
            </div>

            {/* Employee Search */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Find Employee</h2>
                <div className="flex items-center space-x-4">
                    <div className="flex-1">
                        <input
                            type="text"
                            value={employeeId}
                            onChange={(e) => setEmployeeId(e.target.value)}
                            placeholder="Enter Employee ID"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <button
                        onClick={checkEmployeeAttendance}
                        disabled={loading || !employeeId}
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Search
                    </button>
                </div>
            </div>

            {message.text && (
                <div className={`mb-6 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                    }`}>
                    <div className="flex items-center">
                        {message.type === 'success' ? (
                            <CheckCircle className="h-5 w-5 mr-2" />
                        ) : (
                            <AlertCircle className="h-5 w-5 mr-2" />
                        )}
                        {message.text}
                    </div>
                </div>
            )}

            {/* Employee Info */}
            {employee && (
                <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center">
                            <div className="h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center">
                                <span className="text-2xl font-bold text-blue-600">
                                    {employee.firstName?.charAt(0)}{employee.lastName?.charAt(0)}
                                </span>
                            </div>
                            <div className="ml-4">
                                <h3 className="text-xl font-semibold text-gray-800">
                                    {employee.firstName} {employee.lastName}
                                </h3>
                                <p className="text-gray-600">ID: {employee.employeeId} • {employee.department}</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-gray-500">Today</p>
                            <p className="text-lg font-semibold">
                                {new Date().toLocaleDateString('en-US', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                })}
                            </p>
                        </div>
                    </div>

                    {/* Attendance Status */}
                    <div className={`p-6 rounded-lg mb-6 ${status === 'NOT_CHECKED_IN' ? 'bg-yellow-50 border border-yellow-200' :
                            status === 'CHECKED_IN' ? 'bg-blue-50 border border-blue-200' :
                                'bg-green-50 border border-green-200'
                        }`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <h4 className="text-lg font-semibold mb-2">Current Status</h4>
                                <div className="flex items-center">
                                    <div className={`h-3 w-3 rounded-full mr-2 ${status === 'NOT_CHECKED_IN' ? 'bg-yellow-500' :
                                            status === 'CHECKED_IN' ? 'bg-blue-500' : 'bg-green-500'
                                        }`}></div>
                                    <span className="font-medium">
                                        {status === 'NOT_CHECKED_IN' ? 'Not Checked In' :
                                            status === 'CHECKED_IN' ? 'Currently Working' : 'Completed for Today'}
                                    </span>
                                </div>
                            </div>
                            <div className="text-right">
                                {attendance?.checkIn && (
                                    <p className="text-sm text-gray-600">Check-in: {attendance.checkIn}</p>
                                )}
                                {attendance?.checkOut && (
                                    <p className="text-sm text-gray-600">Check-out: {attendance.checkOut}</p>
                                )}
                                {attendance?.hoursWorked && (
                                    <p className="text-sm font-medium text-gray-800">
                                        Hours: {attendance.hoursWorked.toFixed(1)}h
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-center space-x-6">
                        {status === 'NOT_CHECKED_IN' && (
                            <button
                                onClick={handleCheckIn}
                                disabled={loading}
                                className="px-8 py-4 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex flex-col items-center"
                            >
                                <Clock className="h-8 w-8 mb-2" />
                                <span className="text-lg font-semibold">Check In</span>
                                <span className="text-sm opacity-90">Start your work day</span>
                            </button>
                        )}

                        {status === 'CHECKED_IN' && (
                            <>
                                <button
                                    onClick={handleCheckOut}
                                    disabled={loading}
                                    className="px-8 py-4 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex flex-col items-center"
                                >
                                    <XCircle className="h-8 w-8 mb-2" />
                                    <span className="text-lg font-semibold">Check Out</span>
                                    <span className="text-sm opacity-90">End your work day</span>
                                </button>

                                <button
                                    onClick={() => {/* Mark break functionality */ }}
                                    className="px-8 py-4 bg-yellow-600 text-white rounded-xl hover:bg-yellow-700 transition-colors duration-200 flex flex-col items-center"
                                >
                                    <Clock className="h-8 w-8 mb-2" />
                                    <span className="text-lg font-semibold">Break</span>
                                    <span className="text-sm opacity-90">Take a break</span>
                                </button>
                            </>
                        )}

                        {status === 'CHECKED_OUT' && (
                            <div className="text-center py-4">
                                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
                                <p className="text-gray-700">Attendance completed for today</p>
                                <p className="text-sm text-gray-500 mt-1">
                                    Checked out at {attendance.checkOut}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Today's Summary</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                        <div className="flex items-center">
                            <Clock className="h-5 w-5 text-blue-600 mr-2" />
                            <span className="font-medium">Total Present</span>
                        </div>
                        <p className="text-2xl font-bold mt-2">142</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                        <div className="flex items-center">
                            <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                            <span className="font-medium">On Time</span>
                        </div>
                        <p className="text-2xl font-bold mt-2">128</p>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg">
                        <div className="flex items-center">
                            <XCircle className="h-5 w-5 text-red-600 mr-2" />
                            <span className="font-medium">Late Arrivals</span>
                        </div>
                        <p className="text-2xl font-bold mt-2">14</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CheckInOut;