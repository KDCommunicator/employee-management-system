import axiosInstance from './axiosConfig';

// Mock data generators
const generateMockPayroll = (id, employeeId = null) => {
    const departments = ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance', 'Operations'];
    const positions = ['Software Engineer', 'Senior Developer', 'Team Lead', 'Manager', 'Director', 'Analyst', 'Specialist'];
    const statuses = ['draft', 'pending', 'approved', 'processed', 'paid', 'rejected'];
    const paymentMethods = ['bank-transfer', 'check', 'direct-deposit'];

    const firstName = ['John', 'Sarah', 'Mike', 'Emma', 'David', 'Lisa'][Math.floor(Math.random() * 6)];
    const lastName = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Davis'][Math.floor(Math.random() * 6)];
    const department = departments[Math.floor(Math.random() * departments.length)];
    const baseSalary = Math.floor(Math.random() * 50000) + 50000;

    // Generate realistic payroll period (current or previous month)
    const currentDate = new Date();
    const payrollMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() - Math.floor(Math.random() * 3), 1);
    const yearMonth = `${payrollMonth.getFullYear()}-${String(payrollMonth.getMonth() + 1).padStart(2, '0')}`;

    const overtimeHours = Math.floor(Math.random() * 20);
    const overtimeRate = baseSalary / 160 * 1.5; // 1.5x hourly rate
    const overtimePay = overtimeHours * overtimeRate;

    const bonuses = Math.floor(Math.random() * 5000);
    const allowances = Math.floor(Math.random() * 2000);

    const deductions = {
        tax: baseSalary * 0.22,
        insurance: baseSalary * 0.08,
        retirement: baseSalary * 0.05,
        other: Math.floor(Math.random() * 1000)
    };

    const totalDeductions = Object.values(deductions).reduce((sum, val) => sum + val, 0);
    const grossSalary = baseSalary + overtimePay + bonuses + allowances;
    const netSalary = grossSalary - totalDeductions;

    return {
        id: id || `PAY${Date.now()}`,
        payrollId: `PAY-${yearMonth}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
        employeeId: employeeId || `EMP${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
        employeeName: `${firstName} ${lastName}`,
        department,
        position: positions[Math.floor(Math.random() * positions.length)],
        period: yearMonth,
        periodName: payrollMonth.toLocaleString('default', { month: 'long', year: 'numeric' }),
        payDate: new Date(payrollMonth.getFullYear(), payrollMonth.getMonth() + 1, 15).toISOString().split('T')[0],
        status: statuses[Math.floor(Math.random() * statuses.length)],
        paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],

        // Earnings
        earnings: {
            baseSalary,
            overtime: {
                hours: overtimeHours,
                rate: overtimeRate,
                amount: overtimePay
            },
            bonuses,
            allowances,
            commissions: department === 'Sales' ? Math.floor(Math.random() * 10000) : 0,
            other: Math.floor(Math.random() * 500)
        },

        // Deductions
        deductions,

        // Totals
        grossSalary,
        totalDeductions,
        netSalary,

        // Additional details
        workingDays: 22,
        presentDays: Math.floor(Math.random() * 5) + 18,
        taxId: `TAX-${Math.floor(Math.random() * 1000000)}`,
        bankAccount: `****${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
        approvedBy: Math.random() > 0.5 ? 'Finance Manager' : null,
        approvedAt: Math.random() > 0.5 ? new Date().toISOString() : null,
        notes: Math.random() > 0.7 ? 'Additional bonus for exceptional performance' : null
    };
};

const generateMockPayrolls = (count = 25) => {
    return Array.from({ length: count }, (_, i) => generateMockPayroll(i + 1));
};

const generateMockEmployeePayrolls = (employeeId) => {
    const payrolls = Array.from({ length: 6 }, (_, i) => {
        const payrollDate = new Date();
        payrollDate.setMonth(payrollDate.getMonth() - i);
        const payroll = generateMockPayroll(i + 1000, employeeId);
        payroll.period = `${payrollDate.getFullYear()}-${String(payrollDate.getMonth() + 1).padStart(2, '0')}`;
        payroll.periodName = payrollDate.toLocaleString('default', { month: 'long', year: 'numeric' });
        return payroll;
    }).reverse();

    const totalYearToDate = payrolls.reduce((sum, payroll) => sum + payroll.netSalary, 0);
    const averageMonthly = totalYearToDate / payrolls.length;

    return {
        employeeId,
        employeeName: payrolls[0]?.employeeName || 'Employee Name',
        payrolls,
        summary: {
            totalPayrolls: payrolls.length,
            totalYearToDate,
            averageMonthly,
            highestSalary: Math.max(...payrolls.map(p => p.netSalary)),
            lowestSalary: Math.min(...payrolls.map(p => p.netSalary)),
            taxYearToDate: payrolls.reduce((sum, payroll) => sum + payroll.deductions.tax, 0)
        },
        mockData: true
    };
};

const generateMockPayrollSummary = (month) => {
    const payrolls = generateMockPayrolls(145);

    const totalGross = payrolls.reduce((sum, payroll) => sum + payroll.grossSalary, 0);
    const totalNet = payrolls.reduce((sum, payroll) => sum + payroll.netSalary, 0);
    const totalTax = payrolls.reduce((sum, payroll) => sum + payroll.deductions.tax, 0);

    const departmentBreakdown = payrolls.reduce((acc, payroll) => {
        if (!acc[payroll.department]) {
            acc[payroll.department] = { totalGross: 0, totalNet: 0, count: 0 };
        }
        acc[payroll.department].totalGross += payroll.grossSalary;
        acc[payroll.department].totalNet += payroll.netSalary;
        acc[payroll.department].count++;
        return acc;
    }, {});

    const statusBreakdown = payrolls.reduce((acc, payroll) => {
        if (!acc[payroll.status]) acc[payroll.status] = 0;
        acc[payroll.status]++;
        return acc;
    }, {});

    return {
        month: month || new Date().toISOString().slice(0, 7),
        periodName: month
            ? new Date(month + '-01').toLocaleString('default', { month: 'long', year: 'numeric' })
            : 'Current Month',
        summary: {
            totalEmployees: payrolls.length,
            totalGross,
            totalNet,
            totalTax,
            averageGross: totalGross / payrolls.length,
            averageNet: totalNet / payrolls.length,
            processingCost: Math.floor(totalGross * 0.01) // 1% processing cost estimate
        },
        departmentBreakdown: Object.entries(departmentBreakdown).map(([dept, data]) => ({
            department: dept,
            employeeCount: data.count,
            totalGross: data.totalGross,
            totalNet: data.totalNet,
            averageGross: data.totalGross / data.count,
            averageNet: data.totalNet / data.count
        })),
        statusBreakdown,
        topEarners: payrolls
            .sort((a, b) => b.netSalary - a.netSalary)
            .slice(0, 5)
            .map(payroll => ({
                employeeId: payroll.employeeId,
                employeeName: payroll.employeeName,
                department: payroll.department,
                netSalary: payroll.netSalary,
                position: payroll.position
            })),
        mockData: true
    };
};

const generateMockPayslip = (id) => {
    const payroll = generateMockPayroll(id);

    return {
        ...payroll,
        payslipId: `PSLIP-${payroll.payrollId}`,
        company: {
            name: 'TechCorp Inc.',
            address: '123 Business Ave, Suite 100',
            city: 'San Francisco, CA 94107',
            phone: '(415) 555-0123',
            email: 'payroll@techcorp.com',
            taxId: '12-3456789'
        },
        employee: {
            id: payroll.employeeId,
            name: payroll.employeeName,
            department: payroll.department,
            position: payroll.position,
            joinDate: new Date(Date.now() - Math.floor(Math.random() * 5) * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            taxId: payroll.taxId,
            bankAccount: payroll.bankAccount
        },
        detailedEarnings: [
            { type: 'Basic Salary', amount: payroll.earnings.baseSalary },
            { type: 'Overtime', hours: payroll.earnings.overtime.hours, rate: payroll.earnings.overtime.rate, amount: payroll.earnings.overtime.amount },
            { type: 'Bonus', amount: payroll.earnings.bonuses },
            { type: 'Allowance', amount: payroll.earnings.allowances },
            { type: 'Commission', amount: payroll.earnings.commissions },
            { type: 'Other', amount: payroll.earnings.other }
        ].filter(item => item.amount > 0),
        detailedDeductions: [
            { type: 'Federal Tax', amount: payroll.deductions.tax },
            { type: 'State Tax', amount: payroll.deductions.tax * 0.1 },
            { type: 'Health Insurance', amount: payroll.deductions.insurance },
            { type: 'Retirement (401k)', amount: payroll.deductions.retirement },
            { type: 'Other Deductions', amount: payroll.deductions.other }
        ].filter(item => item.amount > 0),
        ytdSummary: {
            grossSalary: payroll.grossSalary * 6, // Approx 6 months
            totalTax: payroll.deductions.tax * 6,
            netSalary: payroll.netSalary * 6
        },
        paymentDetails: {
            method: payroll.paymentMethod === 'bank-transfer' ? 'Bank Transfer' :
                payroll.paymentMethod === 'check' ? 'Paper Check' : 'Direct Deposit',
            date: payroll.payDate,
            reference: `PAY-REF-${payroll.payrollId}`,
            status: payroll.status === 'paid' ? 'Paid' :
                payroll.status === 'processed' ? 'Processing' : 'Pending'
        },
        notes: 'This is an automatically generated payslip. Contact HR for any discrepancies.',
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

export const payrollAPI = {
    // Get all payrolls with mock fallback
    getAll: async (yearMonth = null, employeeId = null) => {
        if (isDevelopment) {
            console.log('Mock: Fetching all payrolls', { yearMonth, employeeId });
            let payrolls = generateMockPayrolls(30);

            // Apply filters
            if (yearMonth) {
                payrolls = payrolls.filter(payroll => payroll.period === yearMonth);
            }
            if (employeeId) {
                payrolls = payrolls.filter(payroll => payroll.employeeId === employeeId);
            }

            const totalGross = payrolls.reduce((sum, payroll) => sum + payroll.grossSalary, 0);
            const totalNet = payrolls.reduce((sum, payroll) => sum + payroll.netSalary, 0);

            return {
                payrolls,
                total: payrolls.length,
                summary: {
                    totalGross,
                    totalNet,
                    totalTax: payrolls.reduce((sum, payroll) => sum + payroll.deductions.tax, 0),
                    averageGross: totalGross / (payrolls.length || 1),
                    averageNet: totalNet / (payrolls.length || 1)
                },
                mockData: true
            };
        }

        return safeApiCall(
            () => {
                const params = {};
                if (yearMonth) params.yearMonth = yearMonth;
                if (employeeId) params.employeeId = employeeId;
                return axiosInstance.get('/payroll', { params });
            },
            () => {
                let payrolls = generateMockPayrolls(30);
                if (yearMonth) payrolls = payrolls.filter(p => p.period === yearMonth);
                if (employeeId) payrolls = payrolls.filter(p => p.employeeId === employeeId);
                return { payrolls, total: payrolls.length, mockData: true };
            }
        );
    },

    // Get payroll by ID with mock fallback
    getById: async (id) => {
        if (isDevelopment) {
            console.log('Mock: Fetching payroll by ID', id);
            const payroll = generateMockPayroll(id);

            // Add audit trail
            payroll.auditTrail = [
                { action: 'Created', by: 'System', at: payroll.createdAt },
                { action: 'Approved', by: 'Finance Manager', at: payroll.approvedAt || new Date().toISOString() },
                { action: 'Processed', by: 'Payroll System', at: new Date().toISOString() }
            ];

            return payroll;
        }

        return safeApiCall(
            () => axiosInstance.get(`/payroll/${id}`),
            () => {
                const payroll = generateMockPayroll(id);
                return { ...payroll, mockData: true };
            }
        );
    },

    // Generate payroll with mock fallback
    generate: async (month, employeeIds = null) => {
        if (isDevelopment) {
            console.log('Mock: Generating payroll', { month, employeeIds });
            const generatedPayrolls = employeeIds
                ? employeeIds.map(id => generateMockPayroll(Date.now() + Math.random(), id))
                : generateMockPayrolls(5);

            generatedPayrolls.forEach(payroll => {
                payroll.period = month;
                const payrollDate = new Date(month + '-01');
                payroll.periodName = payrollDate.toLocaleString('default', { month: 'long', year: 'numeric' });
                payroll.status = 'draft';
            });

            return {
                success: true,
                message: `Payroll generated successfully for ${month} (Mock Data)`,
                generatedCount: generatedPayrolls.length,
                payrolls: generatedPayrolls,
                mockData: true
            };
        }

        try {
            const params = { month };
            if (employeeIds) params.employeeIds = employeeIds.join(',');
            const response = await axiosInstance.post('/payroll/generate', null, { params });
            return response.data;
        } catch (error) {
            console.warn('Generate payroll API failed, returning mock response');
            return {
                success: true,
                message: 'Payroll generated successfully (Mock)',
                generatedCount: 5,
                payrolls: generateMockPayrolls(5),
                mockData: true
            };
        }
    },

    // Create payroll with mock fallback
    create: async (payrollData) => {
        if (isDevelopment) {
            console.log('Mock: Creating payroll', payrollData);
            const newPayroll = {
                ...payrollData,
                id: `PAY${Date.now()}`,
                payrollId: `PAY-${payrollData.period}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
                status: 'draft',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            return {
                success: true,
                message: 'Payroll created successfully (Mock Data)',
                payroll: newPayroll,
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.post('/payroll', payrollData);
            return response.data;
        } catch (error) {
            console.warn('Create payroll API failed, returning mock response');
            return {
                success: true,
                message: 'Payroll created successfully (Mock)',
                payroll: {
                    ...payrollData,
                    id: `PAY${Date.now()}`,
                    createdAt: new Date().toISOString(),
                    mockData: true
                },
                mockData: true
            };
        }
    },

    // Update payroll with mock fallback
    update: async (id, payrollData) => {
        if (isDevelopment) {
            console.log('Mock: Updating payroll', id, payrollData);
            return {
                success: true,
                message: 'Payroll updated successfully (Mock Data)',
                payroll: {
                    ...generateMockPayroll(id),
                    ...payrollData,
                    updatedAt: new Date().toISOString()
                },
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.put(`/payroll/${id}`, payrollData);
            return response.data;
        } catch (error) {
            console.warn('Update payroll API failed, returning mock response');
            return {
                success: true,
                message: 'Payroll updated successfully (Mock)',
                payroll: {
                    ...payrollData,
                    id,
                    updatedAt: new Date().toISOString(),
                    mockData: true
                },
                mockData: true
            };
        }
    },

    // Update payroll status with mock fallback
    updateStatus: async (id, status) => {
        if (isDevelopment) {
            console.log('Mock: Updating payroll status', { id, status });
            return {
                success: true,
                message: `Payroll status updated to ${status} (Mock Data)`,
                payroll: {
                    ...generateMockPayroll(id),
                    status,
                    updatedAt: new Date().toISOString(),
                    approvedBy: status === 'approved' ? 'Finance Manager' : null,
                    approvedAt: status === 'approved' ? new Date().toISOString() : null
                },
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.put(`/payroll/${id}/status`, null, {
                params: { status }
            });
            return response.data;
        } catch (error) {
            console.warn('Update status API failed, returning mock response');
            return {
                success: true,
                message: 'Payroll status updated successfully (Mock)',
                payroll: {
                    id,
                    status,
                    updatedAt: new Date().toISOString(),
                    mockData: true
                },
                mockData: true
            };
        }
    },

    // Get employee payrolls with mock fallback
    getEmployeePayrolls: async (employeeId) => {
        if (isDevelopment) {
            console.log('Mock: Fetching employee payrolls', employeeId);
            return generateMockEmployeePayrolls(employeeId);
        }

        return safeApiCall(
            () => axiosInstance.get(`/payroll/employee/${employeeId}`),
            () => generateMockEmployeePayrolls(employeeId)
        );
    },

    // Generate payslip with mock fallback
    generatePayslip: async (id) => {
        if (isDevelopment) {
            console.log('Mock: Generating payslip', id);
            return generateMockPayslip(id);
        }

        return safeApiCall(
            () => axiosInstance.get(`/payroll/payslip/${id}`),
            () => generateMockPayslip(id)
        );
    },

    // Get payroll summary with mock fallback
    getPayrollSummary: async (month) => {
        if (isDevelopment) {
            console.log('Mock: Fetching payroll summary', month);
            return generateMockPayrollSummary(month);
        }

        return safeApiCall(
            () => axiosInstance.get(`/payroll/summary/${month}`),
            () => generateMockPayrollSummary(month)
        );
    },

    // Additional utility methods with mock fallback
    getPayrollStats: async (year = null) => {
        if (isDevelopment) {
            console.log('Mock: Fetching payroll statistics', year);

            const currentYear = year || new Date().getFullYear();
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

            const monthlyData = months.map((month, index) => {
                const monthNum = index + 1;
                const totalGross = Math.floor(Math.random() * 2000000) + 3000000;
                const totalNet = totalGross * 0.7; // Approx 30% deductions

                return {
                    month: `${month} ${currentYear}`,
                    period: `${currentYear}-${String(monthNum).padStart(2, '0')}`,
                    totalGross,
                    totalNet,
                    totalTax: totalGross * 0.22,
                    employeeCount: Math.floor(Math.random() * 20) + 130,
                    processed: Math.random() > 0.2
                };
            });

            const yearlyTotal = monthlyData.reduce((sum, month) => sum + month.totalGross, 0);

            return {
                year: currentYear,
                summary: {
                    totalGross: yearlyTotal,
                    totalNet: yearlyTotal * 0.7,
                    totalTax: yearlyTotal * 0.22,
                    averageMonthlyGross: yearlyTotal / 12,
                    totalEmployees: 145,
                    processedMonths: monthlyData.filter(m => m.processed).length
                },
                monthlyBreakdown: monthlyData,
                departmentComparison: [
                    { department: 'Engineering', total: yearlyTotal * 0.4, employees: 45 },
                    { department: 'Sales', total: yearlyTotal * 0.25, employees: 35 },
                    { department: 'Marketing', total: yearlyTotal * 0.15, employees: 25 },
                    { department: 'HR', total: yearlyTotal * 0.1, employees: 15 },
                    { department: 'Finance', total: yearlyTotal * 0.1, employees: 25 }
                ],
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.get('/payroll/stats', {
                params: { year }
            });
            return response.data;
        } catch (error) {
            console.warn('Payroll stats API failed, returning mock data');
            return {
                year: year || new Date().getFullYear(),
                totalGross: 50000000,
                totalNet: 35000000,
                mockData: true
            };
        }
    },

    // Process payroll for payment
    processForPayment: async (payrollIds) => {
        if (isDevelopment) {
            console.log('Mock: Processing payroll for payment', payrollIds);
            return {
                success: true,
                message: `${payrollIds.length} payroll(s) processed for payment (Mock Data)`,
                processedCount: payrollIds.length,
                estimatedCompletion: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours from now
                totalAmount: payrollIds.length * 5000, // Rough estimate
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.post('/payroll/process', { payrollIds });
            return response.data;
        } catch (error) {
            console.warn('Process payroll API failed, returning mock response');
            return {
                success: true,
                message: 'Payroll processed for payment (Mock)',
                processedCount: payrollIds.length,
                mockData: true
            };
        }
    }
};