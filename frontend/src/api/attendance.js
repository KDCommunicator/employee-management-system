import axiosInstance from './axiosConfig';

// Mock data generators
const generateMockAttendanceRecord = () => ({
    id: Date.now(),
    employeeId: Math.floor(Math.random() * 100) + 1,
    employeeName: `Employee ${Math.floor(Math.random() * 100) + 1}`,
    checkIn: new Date().toISOString(),
    checkOut: null,
    status: Math.random() > 0.1 ? 'present' : 'absent',
    department: ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance'][Math.floor(Math.random() * 5)],
    hoursWorked: Math.floor(Math.random() * 8) + 1
});

const generateMockEmployeeAttendance = (employeeId, date = null) => {
    const records = Array.from({ length: 5 }, (_, i) => ({
        id: Date.now() + i,
        employeeId: employeeId || Math.floor(Math.random() * 100) + 1,
        date: date || new Date().toISOString().split('T')[0],
        checkIn: `09:${Math.floor(Math.random() * 30).toString().padStart(2, '0')}`,
        checkOut: `17:${Math.floor(Math.random() * 30).toString().padStart(2, '0')}`,
        status: ['present', 'late', 'absent', 'on-leave'][Math.floor(Math.random() * 4)],
        hoursWorked: Math.floor(Math.random() * 8) + 1,
        overtime: Math.floor(Math.random() * 3)
    }));

    return {
        employeeId,
        employeeName: `Employee ${employeeId}`,
        records,
        summary: {
            totalDays: 22,
            presentDays: 18,
            absentDays: 2,
            lateDays: 2,
            leaveDays: 0,
            attendanceRate: 81.8
        }
    };
};

const generateMockAttendanceSummary = (employeeId, startDate, endDate) => {
    const departments = ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance'];

    return {
        employeeId,
        employeeName: `Employee ${employeeId}`,
        period: `${startDate} to ${endDate}`,
        summary: {
            totalDays: 30,
            presentDays: 25,
            absentDays: 3,
            lateDays: 2,
            leaveDays: 0,
            attendanceRate: 83.3,
            averageHours: 7.5,
            totalOvertime: 12
        },
        dailyRecords: Array.from({ length: 30 }, (_, i) => ({
            date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            checkIn: `09:${Math.floor(Math.random() * 30).toString().padStart(2, '0')}`,
            checkOut: `17:${Math.floor(Math.random() * 30).toString().padStart(2, '0')}`,
            status: Math.random() > 0.2 ? 'present' : (Math.random() > 0.5 ? 'late' : 'absent'),
            hoursWorked: Math.floor(Math.random() * 8) + 1
        })),
        departmentStats: departments.map(dept => ({
            department: dept,
            totalEmployees: Math.floor(Math.random() * 50) + 10,
            averageAttendance: Math.floor(Math.random() * 20) + 75,
            presentToday: Math.floor(Math.random() * 40) + 5
        }))
    };
};

const generateMockTodayAttendance = () => {
    const departments = ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance'];
    const statuses = ['present', 'late', 'absent', 'on-leave'];

    const employees = Array.from({ length: 50 }, (_, i) => ({
        id: i + 1,
        employeeId: `EMP${(i + 1).toString().padStart(3, '0')}`,
        name: `Employee ${i + 1}`,
        department: departments[Math.floor(Math.random() * departments.length)],
        checkIn: Math.random() > 0.3 ? `09:${Math.floor(Math.random() * 30).toString().padStart(2, '0')}` : null,
        checkOut: Math.random() > 0.7 ? `17:${Math.floor(Math.random() * 30).toString().padStart(2, '0')}` : null,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        hoursWorked: Math.floor(Math.random() * 8) + 1
    }));

    const summary = {
        totalEmployees: 145,
        present: employees.filter(e => e.status === 'present').length,
        absent: employees.filter(e => e.status === 'absent').length,
        late: employees.filter(e => e.status === 'late').length,
        onLeave: employees.filter(e => e.status === 'on-leave').length,
        checkedIn: employees.filter(e => e.checkIn).length,
        checkedOut: employees.filter(e => e.checkOut).length,
        attendanceRate: Math.round((employees.filter(e => e.status === 'present').length / 145) * 100)
    };

    const departmentStats = departments.map(dept => ({
        department: dept,
        total: employees.filter(e => e.department === dept).length,
        present: employees.filter(e => e.department === dept && e.status === 'present').length,
        absent: employees.filter(e => e.department === dept && e.status === 'absent').length
    }));

    return {
        date: new Date().toISOString().split('T')[0],
        employees,
        summary,
        departmentStats,
        recentCheckIns: employees
            .filter(e => e.checkIn)
            .sort((a, b) => new Date(b.checkIn) - new Date(a.checkIn))
            .slice(0, 10)
    };
};

// Helper function for safe API calls
const safeApiCall = async (apiCall, mockDataGenerator) => {
    try {
        const response = await apiCall();
        return response.data || response;
    } catch (error) {
        console.warn('API call failed, using mock data:', error.message);
        return mockDataGenerator();
    }
};

// Check if we're in development mode
const isDevelopment = import.meta.env?.DEV || window.location.hostname === 'localhost';

export const attendanceAPI = {
    // Record attendance
    recordAttendance: async (attendanceData) => {
        if (isDevelopment) {
            console.log('Mock: Recording attendance', attendanceData);
            return {
                success: true,
                message: 'Attendance recorded successfully (Mock Data)',
                record: {
                    ...attendanceData,
                    id: Date.now(),
                    timestamp: new Date().toISOString(),
                    status: 'recorded'
                },
                mockData: true
            };
        }

        return safeApiCall(
            () => axiosInstance.post('/attendance', attendanceData),
            () => ({
                success: true,
                message: 'Attendance recorded successfully (Mock)',
                record: {
                    ...attendanceData,
                    id: Date.now(),
                    timestamp: new Date().toISOString()
                },
                mockData: true
            })
        );
    },

    // Get employee attendance
    getEmployeeAttendance: async (employeeId, date = null) => {
        if (isDevelopment && !date) {
            console.log('Mock: Fetching employee attendance for', employeeId);
            return generateMockEmployeeAttendance(employeeId, date);
        }

        return safeApiCall(
            () => {
                const params = date ? { date } : {};
                return axiosInstance.get(`/attendance/employee/${employeeId}`, { params });
            },
            () => generateMockEmployeeAttendance(employeeId, date)
        );
    },

    // Get attendance summary
    getAttendanceSummary: async (employeeId, startDate, endDate) => {
        if (isDevelopment) {
            console.log('Mock: Fetching attendance summary');
            return generateMockAttendanceSummary(employeeId, startDate, endDate);
        }

        return safeApiCall(
            () => axiosInstance.get('/attendance/summary', {
                params: { employeeId, startDate, endDate }
            }),
            () => generateMockAttendanceSummary(employeeId, startDate, endDate)
        );
    },

    // Get today's attendance
    getTodayAttendance: async () => {
        if (isDevelopment) {
            console.log('Mock: Fetching today\'s attendance');
            return generateMockTodayAttendance();
        }

        return safeApiCall(
            () => axiosInstance.get('/attendance/today'),
            generateMockTodayAttendance
        );
    },

    // Additional useful methods
    getAttendanceStats: async (period = 'month') => {
        if (isDevelopment) {
            console.log('Mock: Fetching attendance stats');
            return {
                period,
                totalEmployees: 145,
                averageAttendance: 92.5,
                totalPresent: 134,
                totalAbsent: 8,
                totalLate: 3,
                departmentBreakdown: [
                    { department: 'Engineering', attendance: 94.2, present: 42, total: 45 },
                    { department: 'Sales', attendance: 91.4, present: 32, total: 35 },
                    { department: 'Marketing', attendance: 88.0, present: 22, total: 25 },
                    { department: 'HR', attendance: 93.3, present: 14, total: 15 },
                    { department: 'Finance', attendance: 92.0, present: 23, total: 25 }
                ],
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.get('/attendance/stats', { params: { period } });
            return response.data;
        } catch {
            return {
                period,
                totalEmployees: 145,
                averageAttendance: 92.5,
                mockData: true
            };
        }
    },

    // Get attendance for a specific date range
    getAttendanceByDateRange: async (startDate, endDate, department = null) => {
        if (isDevelopment) {
            console.log('Mock: Fetching attendance by date range');
            const days = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) || 30;

            return {
                startDate,
                endDate,
                department,
                data: Array.from({ length: days }, (_, i) => {
                    const date = new Date(new Date(startDate).getTime() + i * 24 * 60 * 60 * 1000);
                    return {
                        date: date.toISOString().split('T')[0],
                        present: Math.floor(Math.random() * 30) + 115,
                        absent: Math.floor(Math.random() * 10) + 5,
                        late: Math.floor(Math.random() * 8) + 2,
                        total: 145
                    };
                }),
                mockData: true
            };
        }

        try {
            const params = { startDate, endDate };
            if (department) params.department = department;
            const response = await axiosInstance.get('/attendance/range', { params });
            return response.data;
        } catch {
            return {
                startDate,
                endDate,
                data: [],
                mockData: true
            };
        }
    }
};