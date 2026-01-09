import axiosInstance from './axiosConfig';

// Mock data generators
const generateMockTimeEntry = (id, employeeId = null) => {
    const projects = ['Project Alpha', 'Project Beta', 'Project Gamma', 'Project Delta', 'Internal'];
    const tasks = ['Development', 'Testing', 'Design', 'Meeting', 'Documentation', 'Code Review', 'Bug Fix'];
    const employees = [
        { id: 'EMP001', name: 'John Smith', department: 'Engineering' },
        { id: 'EMP002', name: 'Sarah Johnson', department: 'Sales' },
        { id: 'EMP003', name: 'Mike Wilson', department: 'Marketing' },
        { id: 'EMP004', name: 'Emma Davis', department: 'HR' },
        { id: 'EMP005', name: 'David Brown', department: 'Finance' }
    ];

    const selectedEmployee = employeeId
        ? employees.find(e => e.id === employeeId) || employees[Math.floor(Math.random() * employees.length)]
        : employees[Math.floor(Math.random() * employees.length)];

    // Generate random date within last 30 days
    const entryDate = new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000);
    const startTime = new Date(entryDate);
    startTime.setHours(9, Math.floor(Math.random() * 60), 0);

    const durationHours = Math.floor(Math.random() * 8) + 1;
    const endTime = new Date(startTime.getTime() + durationHours * 60 * 60 * 1000);

    return {
        id: id || `TIME${Date.now()}`,
        employeeId: selectedEmployee.id,
        employeeName: selectedEmployee.name,
        employeeDepartment: selectedEmployee.department,
        project: projects[Math.floor(Math.random() * projects.length)],
        task: tasks[Math.floor(Math.random() * tasks.length)],
        description: `Worked on ${tasks[Math.floor(Math.random() * tasks.length)]} for ${projects[Math.floor(Math.random() * projects.length)]}`,
        date: entryDate.toISOString().split('T')[0],
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        duration: durationHours,
        billable: Math.random() > 0.3,
        hourlyRate: Math.floor(Math.random() * 50) + 30,
        status: ['submitted', 'approved', 'rejected', 'pending'][Math.floor(Math.random() * 4)],
        tags: ['development', 'urgent', 'client-work'].slice(0, Math.floor(Math.random() * 3)),
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 7) * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
        approvedBy: Math.random() > 0.7 ? 'Manager Name' : null,
        approvedAt: Math.random() > 0.7 ? new Date().toISOString() : null
    };
};

const generateMockTimeEntries = (count = 50) => {
    return Array.from({ length: count }, (_, i) => generateMockTimeEntry(i + 1));
};

const generateMockEmployeeEntries = (employeeId, startDate, endDate) => {
    const entries = Array.from({ length: 20 }, (_, i) => generateMockTimeEntry(i + 1000, employeeId));

    // Filter by date range if provided
    let filteredEntries = entries;
    if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        filteredEntries = entries.filter(entry => {
            const entryDate = new Date(entry.date);
            return entryDate >= start && entryDate <= end;
        });
    }

    const totalHours = filteredEntries.reduce((sum, entry) => sum + entry.duration, 0);
    const billableHours = filteredEntries.filter(e => e.billable).reduce((sum, entry) => sum + entry.duration, 0);

    return {
        employeeId,
        employeeName: filteredEntries[0]?.employeeName || 'Employee Name',
        period: startDate && endDate ? `${startDate} to ${endDate}` : 'Recent period',
        entries: filteredEntries,
        summary: {
            totalEntries: filteredEntries.length,
            totalHours,
            billableHours,
            nonBillableHours: totalHours - billableHours,
            averageHoursPerDay: (totalHours / (filteredEntries.length || 1)).toFixed(2),
            totalCost: filteredEntries.reduce((sum, entry) => sum + (entry.duration * entry.hourlyRate), 0),
            billableCost: filteredEntries.filter(e => e.billable).reduce((sum, entry) => sum + (entry.duration * entry.hourlyRate), 0)
        },
        byProject: filteredEntries.reduce((acc, entry) => {
            if (!acc[entry.project]) acc[entry.project] = 0;
            acc[entry.project] += entry.duration;
            return acc;
        }, {}),
        byTask: filteredEntries.reduce((acc, entry) => {
            if (!acc[entry.task]) acc[entry.task] = 0;
            acc[entry.task] += entry.duration;
            return acc;
        }, {}),
        mockData: true
    };
};

const generateMockProjectEntries = (projectId, startDate, endDate) => {
    const entries = Array.from({ length: 30 }, (_, i) => {
        const entry = generateMockTimeEntry(i + 2000);
        return { ...entry, project: `Project ${projectId}` };
    });

    // Filter by date range if provided
    let filteredEntries = entries;
    if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        filteredEntries = entries.filter(entry => {
            const entryDate = new Date(entry.date);
            return entryDate >= start && entryDate <= end;
        });
    }

    const totalHours = filteredEntries.reduce((sum, entry) => sum + entry.duration, 0);
    const employees = Array.from(new Set(filteredEntries.map(entry => entry.employeeId)));

    return {
        projectId,
        projectName: `Project ${projectId}`,
        period: startDate && endDate ? `${startDate} to ${endDate}` : 'Recent period',
        entries: filteredEntries,
        summary: {
            totalEntries: filteredEntries.length,
            totalHours,
            billableHours: filteredEntries.filter(e => e.billable).reduce((sum, entry) => sum + entry.duration, 0),
            totalEmployees: employees.length,
            averageHoursPerEmployee: (totalHours / (employees.length || 1)).toFixed(2),
            totalCost: filteredEntries.reduce((sum, entry) => sum + (entry.duration * entry.hourlyRate), 0)
        },
        byEmployee: employees.map(empId => {
            const empEntries = filteredEntries.filter(entry => entry.employeeId === empId);
            const empHours = empEntries.reduce((sum, entry) => sum + entry.duration, 0);
            return {
                employeeId: empId,
                employeeName: empEntries[0]?.employeeName || 'Unknown',
                totalHours: empHours,
                billableHours: empEntries.filter(e => e.billable).reduce((sum, entry) => sum + entry.duration, 0),
                entriesCount: empEntries.length
            };
        }),
        mockData: true
    };
};

const generateMockTimeSummary = (employeeId, period = 'week') => {
    const periods = {
        week: { days: 7, label: 'This Week' },
        month: { days: 30, label: 'This Month' },
        quarter: { days: 90, label: 'This Quarter' },
        year: { days: 365, label: 'This Year' }
    };

    const periodInfo = periods[period] || periods.week;
    const totalHours = Math.floor(Math.random() * 160) + 80;
    const billableHours = Math.floor(totalHours * 0.7);

    return {
        employeeId,
        employeeName: `Employee ${employeeId}`,
        period: periodInfo.label,
        summary: {
            totalHours,
            billableHours,
            nonBillableHours: totalHours - billableHours,
            averageDailyHours: (totalHours / periodInfo.days).toFixed(2),
            overtimeHours: Math.floor(Math.random() * 20),
            utilizationRate: Math.floor(Math.random() * 30) + 70, // 70-100%
            estimatedCost: totalHours * 45
        },
        dailyBreakdown: Array.from({ length: Math.min(periodInfo.days, 30) }, (_, i) => {
            const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
            const hours = Math.floor(Math.random() * 8) + 4;
            return {
                date: date.toISOString().split('T')[0],
                day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()],
                hours,
                billableHours: Math.floor(hours * 0.7),
                projects: ['Project A', 'Project B', 'Internal'][Math.floor(Math.random() * 3)],
                tasks: Math.floor(Math.random() * 5) + 1
            };
        }).reverse(),
        projectBreakdown: [
            { project: 'Project Alpha', hours: Math.floor(totalHours * 0.4), billable: true },
            { project: 'Project Beta', hours: Math.floor(totalHours * 0.3), billable: true },
            { project: 'Internal', hours: Math.floor(totalHours * 0.2), billable: false },
            { project: 'Project Gamma', hours: Math.floor(totalHours * 0.1), billable: true }
        ],
        taskBreakdown: [
            { task: 'Development', hours: Math.floor(totalHours * 0.5) },
            { task: 'Meetings', hours: Math.floor(totalHours * 0.2) },
            { task: 'Testing', hours: Math.floor(totalHours * 0.15) },
            { task: 'Documentation', hours: Math.floor(totalHours * 0.1) },
            { task: 'Code Review', hours: Math.floor(totalHours * 0.05) }
        ],
        mockData: true
    };
};

// Helper function for safe API calls
const safeApiCall = async (apiCall, mockDataGenerator, params = {}) => {
    try {
        const response = await apiCall();
        return response.data || response;
    } catch (error) {
        console.warn('API call failed, using mock data:', error.message);
        return mockDataGenerator(params);
    }
};

// Check if we're in development mode
const isDevelopment = import.meta.env?.DEV || window.location.hostname === 'localhost';

export const timetrackingAPI = {
    // Get all time entries with mock fallback
    getAll: async (params = {}) => {
        if (isDevelopment) {
            console.log('Mock: Fetching all time entries', params);
            let entries = generateMockTimeEntries(40);

            // Apply filters
            if (params.employeeId) {
                entries = entries.filter(entry => entry.employeeId === params.employeeId);
            }
            if (params.project) {
                entries = entries.filter(entry => entry.project === params.project);
            }
            if (params.startDate && params.endDate) {
                const start = new Date(params.startDate);
                const end = new Date(params.endDate);
                entries = entries.filter(entry => {
                    const entryDate = new Date(entry.date);
                    return entryDate >= start && entryDate <= end;
                });
            }
            if (params.status) {
                entries = entries.filter(entry => entry.status === params.status);
            }

            const totalHours = entries.reduce((sum, entry) => sum + entry.duration, 0);

            return {
                entries,
                total: entries.length,
                summary: {
                    totalHours,
                    billableHours: entries.filter(e => e.billable).reduce((sum, entry) => sum + entry.duration, 0),
                    totalCost: entries.reduce((sum, entry) => sum + (entry.duration * entry.hourlyRate), 0),
                    averageHoursPerEntry: (totalHours / (entries.length || 1)).toFixed(2)
                },
                mockData: true
            };
        }

        return safeApiCall(
            () => axiosInstance.get('/timetracking', { params }),
            () => {
                let entries = generateMockTimeEntries(40);
                if (params.employeeId) entries = entries.filter(e => e.employeeId === params.employeeId);
                if (params.project) entries = entries.filter(e => e.project === params.project);
                return { entries, total: entries.length, mockData: true };
            }
        );
    },

    // Get time entry by ID with mock fallback
    getById: async (id) => {
        if (isDevelopment) {
            console.log('Mock: Fetching time entry by ID', id);
            const entry = generateMockTimeEntry(id);

            // Add additional details for single entry view
            return {
                ...entry,
                comments: [
                    { id: 1, user: 'Manager', text: 'Good work on this task', timestamp: '2024-01-10T14:30:00Z' },
                    { id: 2, user: entry.employeeName, text: 'Completed ahead of schedule', timestamp: '2024-01-09T16:45:00Z' }
                ],
                attachments: [
                    { id: 1, name: 'screenshot.png', size: '2.4 MB', uploadedAt: '2024-01-09T15:20:00Z' }
                ],
                relatedTasks: ['TASK-123', 'TASK-124'],
                mockData: true
            };
        }

        return safeApiCall(
            () => axiosInstance.get(`/timetracking/${id}`),
            () => {
                const entry = generateMockTimeEntry(id);
                return { ...entry, mockData: true };
            }
        );
    },

    // Create time entry with mock fallback
    create: async (timeData) => {
        if (isDevelopment) {
            console.log('Mock: Creating time entry', timeData);
            const newEntry = {
                ...timeData,
                id: `TIME${Date.now()}`,
                status: 'submitted',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                employeeName: 'Current User', // Would come from auth in real app
                hourlyRate: 45 // Default rate
            };

            return {
                success: true,
                message: 'Time entry created successfully (Mock Data)',
                entry: newEntry,
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.post('/timetracking', timeData);
            return response.data;
        } catch (error) {
            console.warn('Create time entry API failed, returning mock response');
            return {
                success: true,
                message: 'Time entry created successfully (Mock)',
                entry: {
                    ...timeData,
                    id: `TIME${Date.now()}`,
                    createdAt: new Date().toISOString(),
                    mockData: true
                },
                mockData: true
            };
        }
    },

    // Update time entry with mock fallback
    update: async (id, timeData) => {
        if (isDevelopment) {
            console.log('Mock: Updating time entry', id, timeData);
            return {
                success: true,
                message: 'Time entry updated successfully (Mock Data)',
                entry: {
                    ...generateMockTimeEntry(id),
                    ...timeData,
                    updatedAt: new Date().toISOString()
                },
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.put(`/timetracking/${id}`, timeData);
            return response.data;
        } catch (error) {
            console.warn('Update time entry API failed, returning mock response');
            return {
                success: true,
                message: 'Time entry updated successfully (Mock)',
                entry: {
                    ...timeData,
                    id,
                    updatedAt: new Date().toISOString(),
                    mockData: true
                },
                mockData: true
            };
        }
    },

    // Delete time entry with mock fallback
    delete: async (id) => {
        if (isDevelopment) {
            console.log('Mock: Deleting time entry', id);
            return {
                success: true,
                message: 'Time entry deleted successfully (Mock Data)',
                mockData: true
            };
        }

        try {
            await axiosInstance.delete(`/timetracking/${id}`);
            return { success: true, message: 'Time entry deleted successfully' };
        } catch (error) {
            console.warn('Delete time entry API failed, returning mock response');
            return {
                success: true,
                message: 'Time entry deleted successfully (Mock)',
                mockData: true
            };
        }
    },

    // Get employee time entries with mock fallback
    getEmployeeEntries: async (employeeId, startDate, endDate) => {
        if (isDevelopment) {
            console.log('Mock: Fetching employee time entries', { employeeId, startDate, endDate });
            return generateMockEmployeeEntries(employeeId, startDate, endDate);
        }

        return safeApiCall(
            () => axiosInstance.get(`/timetracking/employee/${employeeId}`, {
                params: { startDate, endDate }
            }),
            () => generateMockEmployeeEntries(employeeId, startDate, endDate)
        );
    },

    // Get project time entries with mock fallback
    getProjectEntries: async (projectId, startDate, endDate) => {
        if (isDevelopment) {
            console.log('Mock: Fetching project time entries', { projectId, startDate, endDate });
            return generateMockProjectEntries(projectId, startDate, endDate);
        }

        return safeApiCall(
            () => axiosInstance.get(`/timetracking/project/${projectId}`, {
                params: { startDate, endDate }
            }),
            () => generateMockProjectEntries(projectId, startDate, endDate)
        );
    },

    // Get time summary with mock fallback
    getSummary: async (employeeId, period = 'week') => {
        if (isDevelopment) {
            console.log('Mock: Fetching time summary', { employeeId, period });
            return generateMockTimeSummary(employeeId, period);
        }

        return safeApiCall(
            () => axiosInstance.get(`/timetracking/summary/${employeeId}`, {
                params: { period }
            }),
            () => generateMockTimeSummary(employeeId, period)
        );
    },

    // Additional utility methods with mock fallback
    getTimeStats: async (period = 'month', department = null) => {
        if (isDevelopment) {
            console.log('Mock: Fetching time statistics', { period, department });

            const periods = {
                week: { label: 'This Week', totalHours: 840, billableHours: 620 },
                month: { label: 'This Month', totalHours: 3200, billableHours: 2350 },
                quarter: { label: 'This Quarter', totalHours: 9600, billableHours: 7100 },
                year: { label: 'This Year', totalHours: 38400, billableHours: 28500 }
            };

            const periodInfo = periods[period] || periods.month;

            return {
                period: periodInfo.label,
                summary: {
                    totalHours: periodInfo.totalHours,
                    billableHours: periodInfo.billableHours,
                    nonBillableHours: periodInfo.totalHours - periodInfo.billableHours,
                    utilizationRate: Math.round((periodInfo.billableHours / periodInfo.totalHours) * 100),
                    averageHoursPerEmployee: 38.5,
                    totalCost: periodInfo.totalHours * 45,
                    billableCost: periodInfo.billableHours * 45
                },
                byDepartment: [
                    { department: 'Engineering', totalHours: Math.floor(periodInfo.totalHours * 0.4), employees: 45 },
                    { department: 'Sales', totalHours: Math.floor(periodInfo.totalHours * 0.25), employees: 35 },
                    { department: 'Marketing', totalHours: Math.floor(periodInfo.totalHours * 0.15), employees: 25 },
                    { department: 'HR', totalHours: Math.floor(periodInfo.totalHours * 0.1), employees: 15 },
                    { department: 'Finance', totalHours: Math.floor(periodInfo.totalHours * 0.1), employees: 25 }
                ].filter(dept => !department || dept.department === department),
                byProject: [
                    { project: 'Project Alpha', hours: Math.floor(periodInfo.totalHours * 0.3), billable: true },
                    { project: 'Project Beta', hours: Math.floor(periodInfo.totalHours * 0.25), billable: true },
                    { project: 'Project Gamma', hours: Math.floor(periodInfo.totalHours * 0.2), billable: true },
                    { project: 'Internal', hours: Math.floor(periodInfo.totalHours * 0.25), billable: false }
                ],
                topEmployees: [
                    { employeeId: 'EMP001', name: 'John Smith', hours: 42, billableHours: 38 },
                    { employeeId: 'EMP002', name: 'Sarah Johnson', hours: 40, billableHours: 35 },
                    { employeeId: 'EMP003', name: 'Mike Wilson', hours: 38, billableHours: 32 },
                    { employeeId: 'EMP004', name: 'Emma Davis', hours: 36, billableHours: 30 },
                    { employeeId: 'EMP005', name: 'David Brown', hours: 35, billableHours: 28 }
                ],
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.get('/timetracking/stats', {
                params: { period, department }
            });
            return response.data;
        } catch (error) {
            console.warn('Time stats API failed, returning mock data');
            return {
                period,
                totalHours: 3200,
                billableHours: 2350,
                mockData: true
            };
        }
    },

    // Submit time for approval
    submitForApproval: async (entryIds) => {
        if (isDevelopment) {
            console.log('Mock: Submitting time for approval', entryIds);
            return {
                success: true,
                message: `${entryIds.length} time entries submitted for approval (Mock Data)`,
                submittedEntries: entryIds,
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.post('/timetracking/submit', { entryIds });
            return response.data;
        } catch (error) {
            console.warn('Submit for approval API failed, returning mock response');
            return {
                success: true,
                message: 'Time entries submitted for approval (Mock)',
                submittedEntries: entryIds,
                mockData: true
            };
        }
    }
};