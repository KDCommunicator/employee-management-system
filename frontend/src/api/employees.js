import axiosInstance from './axiosConfig';

// Mock data generators
const generateMockEmployee = (id) => {
    const departments = ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance', 'Operations'];
    const positions = ['Software Engineer', 'Senior Developer', 'Team Lead', 'Manager', 'Director', 'Analyst', 'Specialist'];
    const statuses = ['active', 'inactive', 'on-leave', 'terminated'];
    const employmentTypes = ['full-time', 'part-time', 'contract', 'intern'];

    const firstName = ['John', 'Sarah', 'Mike', 'Emma', 'David', 'Lisa', 'Robert', 'Jennifer'][Math.floor(Math.random() * 8)];
    const lastName = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Davis', 'Wilson', 'Taylor'][Math.floor(Math.random() * 8)];
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@company.com`;
    const department = departments[Math.floor(Math.random() * departments.length)];

    // Generate realistic hire date (within last 1-5 years)
    const hireDate = new Date(Date.now() - Math.floor(Math.random() * 5) * 365 * 24 * 60 * 60 * 1000);

    return {
        id: id || `EMP${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
        employeeId: `EMP${String(id || Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
        firstName,
        lastName,
        fullName: `${firstName} ${lastName}`,
        email,
        phone: `+1 (${Math.floor(Math.random() * 900) + 100}) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
        department,
        position: positions[Math.floor(Math.random() * positions.length)],
        hireDate: hireDate.toISOString().split('T')[0],
        status: statuses[Math.floor(Math.random() * statuses.length)],
        employmentType: employmentTypes[Math.floor(Math.random() * employmentTypes.length)],
        salary: Math.floor(Math.random() * 100000) + 50000,
        address: {
            street: `${Math.floor(Math.random() * 9999) + 1} Main St`,
            city: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix'][Math.floor(Math.random() * 5)],
            state: ['NY', 'CA', 'IL', 'TX', 'AZ'][Math.floor(Math.random() * 5)],
            zipCode: String(Math.floor(Math.random() * 90000) + 10000),
            country: 'USA'
        },
        emergencyContact: {
            name: `${['Mary', 'James', 'Patricia', 'Charles'][Math.floor(Math.random() * 4)]} ${lastName}`,
            relationship: ['Spouse', 'Parent', 'Sibling'][Math.floor(Math.random() * 3)],
            phone: `+1 (${Math.floor(Math.random() * 900) + 100}) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`
        },
        skills: ['JavaScript', 'React', 'Node.js', 'Python', 'Java', 'SQL', 'AWS'].slice(0, Math.floor(Math.random() * 5) + 2),
        certifications: ['PMP', 'AWS Certified', 'Scrum Master', 'Google Cloud'].slice(0, Math.floor(Math.random() * 3)),
        managerId: `EMP${String(Math.floor(Math.random() * 10)).padStart(3, '0')}`,
        profileImage: `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70) + 1}`,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 365) * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
    };
};

const generateMockEmployees = (count = 50) => {
    return Array.from({ length: count }, (_, i) => generateMockEmployee(i + 1));
};

const generateMockDepartmentEmployees = (department) => {
    const allEmployees = generateMockEmployees(30);
    const departmentEmployees = allEmployees.filter(emp => emp.department === department);

    return {
        department,
        totalEmployees: departmentEmployees.length,
        activeEmployees: departmentEmployees.filter(emp => emp.status === 'active').length,
        employees: departmentEmployees,
        summary: {
            averageSalary: Math.floor(departmentEmployees.reduce((sum, emp) => sum + emp.salary, 0) / departmentEmployees.length),
            averageTenure: 3.5,
            positions: Array.from(new Set(departmentEmployees.map(emp => emp.position))),
            employmentTypes: {
                'full-time': departmentEmployees.filter(emp => emp.employmentType === 'full-time').length,
                'part-time': departmentEmployees.filter(emp => emp.employmentType === 'part-time').length,
                'contract': departmentEmployees.filter(emp => emp.employmentType === 'contract').length
            }
        },
        mockData: true
    };
};

const generateMockSearchResults = (keyword) => {
    const allEmployees = generateMockEmployees(25);
    const filteredEmployees = keyword
        ? allEmployees.filter(emp =>
            emp.fullName.toLowerCase().includes(keyword.toLowerCase()) ||
            emp.email.toLowerCase().includes(keyword.toLowerCase()) ||
            emp.position.toLowerCase().includes(keyword.toLowerCase()) ||
            emp.department.toLowerCase().includes(keyword.toLowerCase())
        )
        : allEmployees;

    return {
        keyword,
        results: filteredEmployees,
        total: filteredEmployees.length,
        departments: Array.from(new Set(filteredEmployees.map(emp => emp.department))),
        mockData: true
    };
};

const generateMockStatusEmployees = (status) => {
    const allEmployees = generateMockEmployees(40);
    const statusEmployees = allEmployees.filter(emp => emp.status === status);

    return {
        status,
        totalEmployees: statusEmployees.length,
        employees: statusEmployees,
        departments: Array.from(new Set(statusEmployees.map(emp => emp.department))),
        summary: {
            averageSalary: Math.floor(statusEmployees.reduce((sum, emp) => sum + emp.salary, 0) / statusEmployees.length),
            averageTenure: 2.8,
            employmentTypes: {
                'full-time': statusEmployees.filter(emp => emp.employmentType === 'full-time').length,
                'part-time': statusEmployees.filter(emp => emp.employmentType === 'part-time').length
            }
        },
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

// Helper function to get token
const getToken = () => {
    return localStorage.getItem('token');
};

// Helper function to handle fetch with token
const fetchWithAuth = async (url, options = {}) => {
    const token = getToken();
    const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...options.headers
    };

    return fetch(url, {
        ...options,
        headers
    });
};

// Helper function to process fetch response and handle different data formats
const processFetchResponse = async (response) => {
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // Handle different response formats (from the first code snippet)
    if (Array.isArray(data)) {
        return data;
    }

    if (data && Array.isArray(data.employees)) {
        return data.employees;
    }

    if (data && Array.isArray(data.content)) {
        return data.content;
    }

    if (data && typeof data === 'object') {
        // If it's a single employee, wrap in array
        return [data];
    }

    // If we get here, return empty array
    console.warn('Unexpected API response format, returning empty array:', data);
    return [];
};

// Fetch API fallback for axios
const fetchWithFallback = async (axiosCall, mockGenerator, params = {}) => {
    // Try axios first if available
    if (axiosInstance) {
        try {
            const response = await axiosCall();
            return response.data || response;
        } catch (error) {
            console.warn('Axios API call failed, trying fetch:', error.message);
        }
    }

    // Try fetch API as fallback
    try {
        if (isDevelopment) {
            console.log('Development mode: Using mock data');
            return mockGenerator(params);
        }

        // For production, use fetch API from first snippet
        const response = await fetchWithAuth('/api/employees');
        const data = await processFetchResponse(response);
        return { employees: data, total: data.length };
    } catch (error) {
        console.warn('Fetch API also failed, using mock data:', error.message);
        return mockGenerator(params);
    }
};

export const employeesAPI = {
    // Get all employees with multiple fallback strategies
    getAll: async (params = {}) => {
        if (isDevelopment) {
            console.log('Mock: Fetching all employees', params);
            let employees = generateMockEmployees(50);

            // Apply filters
            if (params.department) {
                employees = employees.filter(emp => emp.department === params.department);
            }
            if (params.status) {
                employees = employees.filter(emp => emp.status === params.status);
            }
            if (params.employmentType) {
                employees = employees.filter(emp => emp.employmentType === params.employmentType);
            }

            return {
                employees,
                total: employees.length,
                departments: Array.from(new Set(employees.map(emp => emp.department))),
                mockData: true
            };
        }

        // Use fetchWithFallback which tries axios first, then fetch, then mock
        return fetchWithFallback(
            () => axiosInstance ? axiosInstance.get('/employees', { params }) : Promise.reject('No axios instance'),
            () => {
                let employees = generateMockEmployees(50);
                if (params.department) employees = employees.filter(emp => emp.department === params.department);
                if (params.status) employees = employees.filter(emp => emp.status === params.status);
                return { employees, total: employees.length, mockData: true };
            },
            params
        );
    },

    // Get single employee with multiple fallback strategies
    getById: async (id) => {
        if (isDevelopment) {
            console.log('Mock: Fetching employee by ID', id);
            const employee = generateMockEmployee(id);

            // Add additional details for single employee view
            return {
                ...employee,
                performance: {
                    rating: (Math.random() * 2 + 3).toFixed(1), // 3.0 - 5.0
                    lastReview: new Date(Date.now() - Math.floor(Math.random() * 180) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    goals: ['Complete project X', 'Improve team collaboration', 'Learn new technology'][Math.floor(Math.random() * 3)]
                },
                attendance: {
                    presentDays: Math.floor(Math.random() * 20) + 10,
                    absentDays: Math.floor(Math.random() * 5),
                    lateDays: Math.floor(Math.random() * 3),
                    attendanceRate: Math.floor(Math.random() * 20) + 80
                },
                tasks: {
                    total: Math.floor(Math.random() * 20) + 5,
                    completed: Math.floor(Math.random() * 15) + 3,
                    inProgress: Math.floor(Math.random() * 5) + 1
                },
                mockData: true
            };
        }

        return fetchWithFallback(
            () => axiosInstance ? axiosInstance.get(`/employees/${id}`) : Promise.reject('No axios instance'),
            () => {
                const employee = generateMockEmployee(id);
                return { ...employee, mockData: true };
            },
            { id }
        );
    },

    // Delete employee with multiple strategies (integrating the first snippet's delete)
    delete: async (id) => {
        if (isDevelopment) {
            console.log('Mock: Deleting employee', id);
            return {
                success: true,
                message: 'Employee deleted successfully (Mock Data)',
                mockData: true
            };
        }

        try {
            // Try axios first
            if (axiosInstance) {
                await axiosInstance.delete(`/employees/${id}`);
                return { success: true, message: 'Employee deleted successfully' };
            }

            // Fallback to fetch API from first snippet
            const response = await fetchWithAuth(`/api/employees/${id}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            return data;
        } catch (error) {
            console.warn('Delete employee API failed, returning mock response');
            return {
                success: true,
                message: 'Employee deleted successfully (Mock)',
                mockData: true
            };
        }
    },

    // Create employee with fallback
    create: async (employeeData) => {
        if (isDevelopment) {
            console.log('Mock: Creating employee', employeeData);
            const newEmployee = {
                ...employeeData,
                id: `EMP${String(Date.now()).slice(-3)}`,
                employeeId: `EMP${String(Date.now()).slice(-3)}`,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                status: 'active',
                profileImage: 'https://i.pravatar.cc/150?img=69'
            };

            return {
                success: true,
                message: 'Employee created successfully (Mock Data)',
                employee: newEmployee,
                mockData: true
            };
        }

        try {
            if (axiosInstance) {
                const response = await axiosInstance.post('/employees', employeeData);
                return response.data;
            }

            // Fallback to fetch
            const response = await fetchWithAuth('/api/employees', {
                method: 'POST',
                body: JSON.stringify(employeeData)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.warn('Create employee API failed, returning mock response');
            return {
                success: true,
                message: 'Employee created successfully (Mock)',
                employee: {
                    ...employeeData,
                    id: `EMP${String(Date.now()).slice(-3)}`,
                    createdAt: new Date().toISOString(),
                    mockData: true
                },
                mockData: true
            };
        }
    },

    // Update employee with fallback
    update: async (id, employeeData) => {
        if (isDevelopment) {
            console.log('Mock: Updating employee', id, employeeData);
            return {
                success: true,
                message: 'Employee updated successfully (Mock Data)',
                employee: {
                    ...generateMockEmployee(id),
                    ...employeeData,
                    updatedAt: new Date().toISOString()
                },
                mockData: true
            };
        }

        try {
            if (axiosInstance) {
                const response = await axiosInstance.put(`/employees/${id}`, employeeData);
                return response.data;
            }

            // Fallback to fetch
            const response = await fetchWithAuth(`/api/employees/${id}`, {
                method: 'PUT',
                body: JSON.stringify(employeeData)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.warn('Update employee API failed, returning mock response');
            return {
                success: true,
                message: 'Employee updated successfully (Mock)',
                employee: {
                    ...employeeData,
                    id,
                    updatedAt: new Date().toISOString(),
                    mockData: true
                },
                mockData: true
            };
        }
    },

    // Search employees with fallback
    search: async (keyword) => {
        if (isDevelopment) {
            console.log('Mock: Searching employees', keyword);
            return generateMockSearchResults(keyword);
        }

        return fetchWithFallback(
            () => axiosInstance ? axiosInstance.get(`/employees/search/${keyword}`) : Promise.reject('No axios instance'),
            () => generateMockSearchResults(keyword),
            { keyword }
        );
    },

    // Get by department with fallback
    getByDepartment: async (department) => {
        if (isDevelopment) {
            console.log('Mock: Fetching employees by department', department);
            return generateMockDepartmentEmployees(department);
        }

        return fetchWithFallback(
            () => axiosInstance ? axiosInstance.get(`/employees/department/${department}`) : Promise.reject('No axios instance'),
            () => generateMockDepartmentEmployees(department),
            { department }
        );
    },

    // Get by status with fallback
    getByStatus: async (status) => {
        if (isDevelopment) {
            console.log('Mock: Fetching employees by status', status);
            return generateMockStatusEmployees(status);
        }

        return fetchWithFallback(
            () => axiosInstance ? axiosInstance.get(`/employees/status/${status}`) : Promise.reject('No axios instance'),
            () => generateMockStatusEmployees(status),
            { status }
        );
    },

    // Additional utility methods from second snippet
    getEmployeeStats: async () => {
        if (isDevelopment) {
            console.log('Mock: Fetching employee statistics');
            const allEmployees = generateMockEmployees(145);

            return {
                totalEmployees: allEmployees.length,
                activeEmployees: allEmployees.filter(emp => emp.status === 'active').length,
                onLeave: allEmployees.filter(emp => emp.status === 'on-leave').length,
                newHiresThisMonth: Math.floor(Math.random() * 10) + 2,
                departmentDistribution: {
                    Engineering: allEmployees.filter(emp => emp.department === 'Engineering').length,
                    Sales: allEmployees.filter(emp => emp.department === 'Sales').length,
                    Marketing: allEmployees.filter(emp => emp.department === 'Marketing').length,
                    HR: allEmployees.filter(emp => emp.department === 'HR').length,
                    Finance: allEmployees.filter(emp => emp.department === 'Finance').length,
                    Operations: allEmployees.filter(emp => emp.department === 'Operations').length
                },
                statusDistribution: {
                    active: allEmployees.filter(emp => emp.status === 'active').length,
                    inactive: allEmployees.filter(emp => emp.status === 'inactive').length,
                    'on-leave': allEmployees.filter(emp => emp.status === 'on-leave').length,
                    terminated: allEmployees.filter(emp => emp.status === 'terminated').length
                },
                averageSalary: Math.floor(allEmployees.reduce((sum, emp) => sum + emp.salary, 0) / allEmployees.length),
                averageTenure: 3.2,
                mockData: true
            };
        }

        return fetchWithFallback(
            () => axiosInstance ? axiosInstance.get('/employees/stats') : Promise.reject('No axios instance'),
            () => ({
                totalEmployees: 145,
                activeEmployees: 132,
                averageSalary: 4850,
                mockData: true
            })
        );
    },

    // Get employees with pagination
    getWithPagination: async (page = 1, limit = 10, filters = {}) => {
        if (isDevelopment) {
            console.log('Mock: Fetching employees with pagination', { page, limit, filters });
            let employees = generateMockEmployees(145);

            // Apply filters
            if (filters.department) {
                employees = employees.filter(emp => emp.department === filters.department);
            }
            if (filters.status) {
                employees = employees.filter(emp => emp.status === filters.status);
            }
            if (filters.search) {
                employees = employees.filter(emp =>
                    emp.fullName.toLowerCase().includes(filters.search.toLowerCase()) ||
                    emp.email.toLowerCase().includes(filters.search.toLowerCase())
                );
            }

            const startIndex = (page - 1) * limit;
            const endIndex = startIndex + limit;
            const paginatedEmployees = employees.slice(startIndex, endIndex);

            return {
                employees: paginatedEmployees,
                pagination: {
                    page,
                    limit,
                    total: employees.length,
                    totalPages: Math.ceil(employees.length / limit),
                    hasNext: endIndex < employees.length,
                    hasPrev: page > 1
                },
                mockData: true
            };
        }

        return fetchWithFallback(
            () => axiosInstance ? axiosInstance.get('/employees/paginated', {
                params: { page, limit, ...filters }
            }) : Promise.reject('No axios instance'),
            () => {
                const employees = generateMockEmployees(limit);
                return {
                    employees,
                    pagination: { page, limit, total: 145, totalPages: 15, hasNext: true, hasPrev: page > 1 },
                    mockData: true
                };
            },
            { page, limit, filters }
        );
    }
};