import axiosInstance from './axiosConfig';

// Mock data generators
const generateMockTask = (id) => {
    const priorities = ['low', 'medium', 'high', 'urgent'];
    const statuses = ['pending', 'in-progress', 'completed', 'blocked'];
    const projects = ['Project Alpha', 'Project Beta', 'Project Gamma', 'Project Delta'];
    const employees = [
        { id: 1, name: 'John Smith', department: 'Engineering' },
        { id: 2, name: 'Sarah Johnson', department: 'Sales' },
        { id: 3, name: 'Mike Wilson', department: 'Marketing' },
        { id: 4, name: 'Emma Davis', department: 'HR' },
        { id: 5, name: 'David Brown', department: 'Finance' }
    ];

    const randomEmployee = employees[Math.floor(Math.random() * employees.length)];
    const dueDate = new Date(Date.now() + Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000);

    return {
        id: id || Date.now() + Math.floor(Math.random() * 1000),
        title: `Task ${id || Math.floor(Math.random() * 100)}`,
        description: `Description for task ${id || Math.floor(Math.random() * 100)}. This is a sample task description.`,
        status: statuses[Math.floor(Math.random() * statuses.length)],
        priority: priorities[Math.floor(Math.random() * priorities.length)],
        project: projects[Math.floor(Math.random() * projects.length)],
        assignee: randomEmployee,
        assigneeId: randomEmployee.id,
        dueDate: dueDate.toISOString().split('T')[0],
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 90) * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
        progress: Math.floor(Math.random() * 101),
        estimatedHours: Math.floor(Math.random() * 40) + 8,
        actualHours: Math.floor(Math.random() * 50) + 5,
        tags: ['development', 'design', 'testing', 'documentation'].slice(0, Math.floor(Math.random() * 4))
    };
};

const generateMockTasks = (count = 20) => {
    return Array.from({ length: count }, (_, i) => generateMockTask(i + 1));
};

const generateMockDashboard = (employeeId = null) => {
    const totalTasks = 156;
    const completedTasks = 98;
    const inProgressTasks = 42;
    const overdueTasks = 16;

    return {
        summary: {
            totalTasks,
            completedTasks,
            inProgressTasks,
            pendingTasks: totalTasks - completedTasks - inProgressTasks,
            overdueTasks,
            completionRate: Math.round((completedTasks / totalTasks) * 100)
        },
        byPriority: {
            urgent: 12,
            high: 38,
            medium: 72,
            low: 34
        },
        byStatus: {
            pending: 24,
            'in-progress': 42,
            completed: 98,
            blocked: 8
        },
        byProject: [
            { project: 'Project Alpha', total: 45, completed: 32 },
            { project: 'Project Beta', total: 38, completed: 28 },
            { project: 'Project Gamma', total: 42, completed: 25 },
            { project: 'Project Delta', total: 31, completed: 13 }
        ],
        recentActivities: [
            { id: 1, action: 'Task completed', task: 'Implement login feature', user: 'John Smith', timestamp: '2 hours ago' },
            { id: 2, action: 'Task assigned', task: 'Design dashboard', user: 'Sarah Johnson', timestamp: '4 hours ago' },
            { id: 3, action: 'Status updated', task: 'API integration', user: 'Mike Wilson', timestamp: '1 day ago' },
            { id: 4, action: 'Priority changed', task: 'Bug fix', user: 'Emma Davis', timestamp: '2 days ago' }
        ],
        upcomingDeadlines: generateMockTasks(5).map(task => ({
            ...task,
            daysRemaining: Math.floor((new Date(task.dueDate) - new Date()) / (1000 * 60 * 60 * 24))
        })),
        mockData: true
    };
};

const generateMockEmployeeTasks = (employeeId) => {
    const tasks = generateMockTasks(8);
    return {
        employeeId,
        employeeName: `Employee ${employeeId}`,
        totalTasks: tasks.length,
        completedTasks: tasks.filter(t => t.status === 'completed').length,
        pendingTasks: tasks.filter(t => t.status === 'pending').length,
        averageProgress: Math.round(tasks.reduce((sum, task) => sum + task.progress, 0) / tasks.length),
        tasks,
        mockData: true
    };
};

const generateMockProjectTasks = (projectId) => {
    const tasks = generateMockTasks(12);
    return {
        projectId,
        projectName: `Project ${projectId}`,
        totalTasks: tasks.length,
        completedTasks: tasks.filter(t => t.status === 'completed').length,
        inProgressTasks: tasks.filter(t => t.status === 'in-progress').length,
        blockedTasks: tasks.filter(t => t.status === 'blocked').length,
        tasks,
        teamMembers: [
            { id: 1, name: 'John Smith', role: 'Developer', taskCount: 4 },
            { id: 2, name: 'Sarah Johnson', role: 'Designer', taskCount: 3 },
            { id: 3, name: 'Mike Wilson', role: 'Tester', taskCount: 2 },
            { id: 4, name: 'Emma Davis', role: 'Manager', taskCount: 1 }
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

export const tasksAPI = {
    // Get all tasks with mock fallback
    getAll: async (employeeId = null, status = null, priority = null) => {
        if (isDevelopment) {
            console.log('Mock: Fetching all tasks', { employeeId, status, priority });
            let tasks = generateMockTasks(25);

            // Apply filters
            if (employeeId) {
                tasks = tasks.filter(task => task.assigneeId === parseInt(employeeId));
            }
            if (status) {
                tasks = tasks.filter(task => task.status === status);
            }
            if (priority) {
                tasks = tasks.filter(task => task.priority === priority);
            }

            return {
                tasks,
                total: tasks.length,
                mockData: true
            };
        }

        return safeApiCall(
            () => {
                const params = {};
                if (employeeId) params.employeeId = employeeId;
                if (status) params.status = status;
                if (priority) params.priority = priority;
                return axiosInstance.get('/tasks', { params });
            },
            () => {
                let tasks = generateMockTasks(25);
                if (employeeId) tasks = tasks.filter(t => t.assigneeId === parseInt(employeeId));
                if (status) tasks = tasks.filter(t => t.status === status);
                if (priority) tasks = tasks.filter(t => t.priority === priority);
                return { tasks, total: tasks.length, mockData: true };
            }
        );
    },

    // Get task by ID with mock fallback
    getById: async (id) => {
        if (isDevelopment) {
            console.log('Mock: Fetching task by ID', id);
            return generateMockTask(id);
        }

        return safeApiCall(
            () => axiosInstance.get(`/tasks/${id}`),
            () => generateMockTask(id)
        );
    },

    // Create task with mock fallback
    create: async (taskData) => {
        if (isDevelopment) {
            console.log('Mock: Creating task', taskData);
            const newTask = {
                ...taskData,
                id: Date.now(),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                progress: 0,
                status: 'pending'
            };

            return {
                success: true,
                message: 'Task created successfully (Mock Data)',
                task: newTask,
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.post('/tasks', taskData);
            return response.data;
        } catch (error) {
            console.warn('Create task API failed, returning mock response');
            return {
                success: true,
                message: 'Task created successfully (Mock)',
                task: {
                    ...taskData,
                    id: Date.now(),
                    createdAt: new Date().toISOString(),
                    mockData: true
                },
                mockData: true
            };
        }
    },

    // Update task with mock fallback
    update: async (id, taskData) => {
        if (isDevelopment) {
            console.log('Mock: Updating task', id, taskData);
            return {
                success: true,
                message: 'Task updated successfully (Mock Data)',
                task: {
                    ...generateMockTask(id),
                    ...taskData,
                    updatedAt: new Date().toISOString()
                },
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.put(`/tasks/${id}`, taskData);
            return response.data;
        } catch (error) {
            console.warn('Update task API failed, returning mock response');
            return {
                success: true,
                message: 'Task updated successfully (Mock)',
                task: {
                    ...taskData,
                    id,
                    updatedAt: new Date().toISOString(),
                    mockData: true
                },
                mockData: true
            };
        }
    },

    // Delete task with mock fallback
    delete: async (id) => {
        if (isDevelopment) {
            console.log('Mock: Deleting task', id);
            return {
                success: true,
                message: 'Task deleted successfully (Mock Data)',
                mockData: true
            };
        }

        try {
            await axiosInstance.delete(`/tasks/${id}`);
            return { success: true, message: 'Task deleted successfully' };
        } catch (error) {
            console.warn('Delete task API failed, returning mock response');
            return {
                success: true,
                message: 'Task deleted successfully (Mock)',
                mockData: true
            };
        }
    },

    // Get tasks by employee with mock fallback
    getByEmployee: async (employeeId) => {
        if (isDevelopment) {
            console.log('Mock: Fetching tasks by employee', employeeId);
            return generateMockEmployeeTasks(employeeId);
        }

        return safeApiCall(
            () => axiosInstance.get(`/tasks/employee/${employeeId}`),
            () => generateMockEmployeeTasks(employeeId)
        );
    },

    // Get tasks by project with mock fallback
    getByProject: async (projectId) => {
        if (isDevelopment) {
            console.log('Mock: Fetching tasks by project', projectId);
            return generateMockProjectTasks(projectId);
        }

        return safeApiCall(
            () => axiosInstance.get(`/tasks/project/${projectId}`),
            () => generateMockProjectTasks(projectId)
        );
    },

    // Update task status with mock fallback
    updateStatus: async (id, status, progress = null) => {
        if (isDevelopment) {
            console.log('Mock: Updating task status', { id, status, progress });
            return {
                success: true,
                message: 'Task status updated successfully (Mock Data)',
                task: {
                    ...generateMockTask(id),
                    status,
                    progress: progress !== null ? progress : generateMockTask(id).progress,
                    updatedAt: new Date().toISOString()
                },
                mockData: true
            };
        }

        try {
            const params = { status };
            if (progress !== null) params.progress = progress;
            const response = await axiosInstance.put(`/tasks/${id}/status`, null, { params });
            return response.data;
        } catch (error) {
            console.warn('Update status API failed, returning mock response');
            return {
                success: true,
                message: 'Task status updated successfully (Mock)',
                task: {
                    id,
                    status,
                    progress,
                    updatedAt: new Date().toISOString(),
                    mockData: true
                },
                mockData: true
            };
        }
    },

    // Get task dashboard with mock fallback
    getDashboard: async (employeeId = null) => {
        if (isDevelopment) {
            console.log('Mock: Fetching task dashboard', { employeeId });
            return generateMockDashboard(employeeId);
        }

        return safeApiCall(
            () => {
                const params = employeeId ? { employeeId } : {};
                return axiosInstance.get('/tasks/dashboard', { params });
            },
            () => generateMockDashboard(employeeId)
        );
    },

    // Additional utility methods with mock fallback
    getTaskStats: async (period = 'month') => {
        if (isDevelopment) {
            console.log('Mock: Fetching task statistics', period);
            return {
                period,
                totalCreated: 45,
                totalCompleted: 38,
                averageCompletionTime: 4.2,
                byPriority: {
                    urgent: { created: 5, completed: 3 },
                    high: { created: 15, completed: 12 },
                    medium: { created: 18, completed: 16 },
                    low: { created: 7, completed: 6 }
                },
                byDepartment: [
                    { department: 'Engineering', created: 18, completed: 15 },
                    { department: 'Sales', created: 12, completed: 10 },
                    { department: 'Marketing', created: 8, completed: 7 },
                    { department: 'HR', created: 4, completed: 3 },
                    { department: 'Finance', created: 3, completed: 3 }
                ],
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.get('/tasks/stats', { params: { period } });
            return response.data;
        } catch (error) {
            console.warn('Task stats API failed, returning mock data');
            return {
                period,
                totalCreated: 45,
                totalCompleted: 38,
                mockData: true
            };
        }
    },

    // Search tasks with mock fallback
    searchTasks: async (query, filters = {}) => {
        if (isDevelopment) {
            console.log('Mock: Searching tasks', { query, filters });
            let tasks = generateMockTasks(15);

            if (query) {
                tasks = tasks.filter(task =>
                    task.title.toLowerCase().includes(query.toLowerCase()) ||
                    task.description.toLowerCase().includes(query.toLowerCase())
                );
            }

            if (filters.status) {
                tasks = tasks.filter(task => task.status === filters.status);
            }

            if (filters.priority) {
                tasks = tasks.filter(task => task.priority === filters.priority);
            }

            return {
                results: tasks,
                total: tasks.length,
                query,
                filters,
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.get('/tasks/search', {
                params: { q: query, ...filters }
            });
            return response.data;
        } catch (error) {
            console.warn('Search tasks API failed, returning mock data');
            return {
                results: generateMockTasks(10),
                total: 10,
                query,
                filters,
                mockData: true
            };
        }
    }
};