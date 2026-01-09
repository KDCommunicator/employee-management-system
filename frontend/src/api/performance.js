import axiosInstance from './axiosConfig';

// Mock data generators
const generateMockPerformanceReview = (id, employeeId = null) => {
    const departments = ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance', 'Operations'];
    const positions = ['Software Engineer', 'Senior Developer', 'Team Lead', 'Manager', 'Director', 'Analyst', 'Specialist'];
    const reviewTypes = ['annual', 'quarterly', 'probation', 'promotion', 'special'];
    const statuses = ['draft', 'in-progress', 'submitted', 'approved', 'completed', 'cancelled'];

    const firstName = ['John', 'Sarah', 'Mike', 'Emma', 'David', 'Lisa'][Math.floor(Math.random() * 6)];
    const lastName = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Davis'][Math.floor(Math.random() * 6)];
    const department = departments[Math.floor(Math.random() * departments.length)];
    const reviewerName = ['Alex Turner', 'Maria Garcia', 'James Wilson', 'Sophie Chen'][Math.floor(Math.random() * 4)];

    const reviewDate = new Date(Date.now() - Math.floor(Math.random() * 180) * 24 * 60 * 60 * 1000);
    const dueDate = new Date(reviewDate.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days later

    const competencies = [
        { name: 'Technical Skills', score: Math.floor(Math.random() * 5) + 1, weight: 30 },
        { name: 'Communication', score: Math.floor(Math.random() * 5) + 1, weight: 20 },
        { name: 'Teamwork', score: Math.floor(Math.random() * 5) + 1, weight: 15 },
        { name: 'Problem Solving', score: Math.floor(Math.random() * 5) + 1, weight: 20 },
        { name: 'Leadership', score: Math.floor(Math.random() * 5) + 1, weight: 15 }
    ];

    const overallScore = competencies.reduce((sum, comp) =>
        sum + (comp.score * comp.weight / 100), 0
    ).toFixed(1);

    const goals = Array.from({ length: 3 }, (_, i) => ({
        id: i + 1,
        description: `Goal ${i + 1}: Improve ${['technical skills', 'communication', 'project management'][i]}`,
        status: ['completed', 'in-progress', 'not-started'][Math.floor(Math.random() * 3)],
        dueDate: new Date(Date.now() + (i + 1) * 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    }));

    return {
        id: id || `REV${Date.now()}`,
        reviewId: `PERF-${reviewDate.getFullYear()}-${String(id || Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
        employeeId: employeeId || `EMP${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
        employeeName: `${firstName} ${lastName}`,
        department,
        position: positions[Math.floor(Math.random() * positions.length)],
        reviewerId: `MGR${String(Math.floor(Math.random() * 100)).padStart(3, '0')}`,
        reviewerName,
        reviewType: reviewTypes[Math.floor(Math.random() * reviewTypes.length)],
        reviewDate: reviewDate.toISOString().split('T')[0],
        dueDate: dueDate.toISOString().split('T')[0],
        status: statuses[Math.floor(Math.random() * statuses.length)],
        overallScore: parseFloat(overallScore),
        rating: parseFloat(overallScore) >= 4.5 ? 'Excellent' :
            parseFloat(overallScore) >= 4.0 ? 'Very Good' :
                parseFloat(overallScore) >= 3.0 ? 'Good' :
                    parseFloat(overallScore) >= 2.0 ? 'Needs Improvement' : 'Unsatisfactory',

        // Competency scores
        competencies,

        // Goals
        goals,

        // Feedback
        strengths: [
            'Strong technical skills and problem-solving abilities',
            'Excellent team player and collaborator',
            'Consistently meets deadlines'
        ].slice(0, Math.floor(Math.random() * 3) + 1),

        areasForImprovement: [
            'Could improve presentation skills',
            'Needs to take more initiative in cross-team collaboration',
            'Should focus on mentoring junior team members'
        ].slice(0, Math.floor(Math.random() * 3) + 1),

        recommendations: [
            'Consider for leadership training',
            'Ready for more complex projects',
            'Would benefit from advanced technical training'
        ].slice(0, Math.floor(Math.random() * 2) + 1),

        // Additional details
        comments: 'Overall strong performance with consistent delivery of high-quality work.',
        isSelfReview: Math.random() > 0.5,
        isPeerReview: Math.random() > 0.7,
        feedbackSubmitted: Math.random() > 0.3,
        createdAt: reviewDate.toISOString(),
        updatedAt: new Date().toISOString(),
        nextReviewDate: new Date(reviewDate.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    };
};

const generateMockPerformanceReviews = (count = 20) => {
    return Array.from({ length: count }, (_, i) => generateMockPerformanceReview(i + 1));
};

const generateMockEmployeeReviews = (employeeId) => {
    const reviews = Array.from({ length: 4 }, (_, i) => {
        const reviewDate = new Date();
        reviewDate.setFullYear(reviewDate.getFullYear() - i);
        const review = generateMockPerformanceReview(i + 1000, employeeId);
        review.reviewDate = reviewDate.toISOString().split('T')[0];
        review.reviewId = `PERF-${reviewDate.getFullYear()}-Q${Math.floor(Math.random() * 4) + 1}`;
        return review;
    }).reverse();

    const averageScore = reviews.reduce((sum, review) => sum + review.overallScore, 0) / reviews.length;
    const scoreTrend = reviews.map(review => review.overallScore);

    return {
        employeeId,
        employeeName: reviews[0]?.employeeName || 'Employee Name',
        reviews,
        summary: {
            totalReviews: reviews.length,
            averageScore: parseFloat(averageScore.toFixed(1)),
            highestScore: Math.max(...reviews.map(r => r.overallScore)),
            lowestScore: Math.min(...reviews.map(r => r.overallScore)),
            lastReviewDate: reviews[0]?.reviewDate,
            nextReviewDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        },
        scoreTrend,
        competencyTrends: reviews.map(review => ({
            date: review.reviewDate,
            technical: review.competencies.find(c => c.name === 'Technical Skills')?.score || 0,
            communication: review.competencies.find(c => c.name === 'Communication')?.score || 0,
            teamwork: review.competencies.find(c => c.name === 'Teamwork')?.score || 0
        })),
        mockData: true
    };
};

const generateMockPerformanceMetrics = (employeeId) => {
    const metrics = {
        attendance: Math.floor(Math.random() * 20) + 80, // 80-100%
        productivity: Math.floor(Math.random() * 30) + 70, // 70-100%
        quality: Math.floor(Math.random() * 25) + 75, // 75-100%
        timeliness: Math.floor(Math.random() * 20) + 75, // 75-95%
        customerSatisfaction: Math.floor(Math.random() * 30) + 70, // 70-100%
        teamwork: Math.floor(Math.random() * 25) + 75 // 75-100%
    };

    const overallScore = Object.values(metrics).reduce((sum, score) => sum + score, 0) / Object.values(metrics).length;

    return {
        employeeId,
        employeeName: `Employee ${employeeId}`,
        period: 'Current Quarter',
        metrics,
        overallScore: parseFloat(overallScore.toFixed(1)),
        rating: overallScore >= 90 ? 'Excellent' :
            overallScore >= 80 ? 'Very Good' :
                overallScore >= 70 ? 'Good' :
                    overallScore >= 60 ? 'Satisfactory' : 'Needs Improvement',

        // Trend data
        trend: Array.from({ length: 6 }, (_, i) => {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            return {
                month: date.toLocaleString('default', { month: 'short' }),
                score: Math.floor(Math.random() * 20) + 70,
                keyMetric: ['attendance', 'productivity', 'quality'][i % 3]
            };
        }).reverse(),

        // Comparison
        departmentAverage: Math.floor(Math.random() * 15) + 75,
        companyAverage: Math.floor(Math.random() * 10) + 80,

        // Key achievements
        achievements: [
            { id: 1, description: 'Completed project ahead of schedule', impact: 'high' },
            { id: 2, description: 'Mentored 2 junior team members', impact: 'medium' },
            { id: 3, description: 'Implemented process improvement saving 10 hours/week', impact: 'high' }
        ],

        // Areas for focus
        focusAreas: [
            { area: 'Cross-department collaboration', priority: 'high' },
            { area: 'Advanced technical training', priority: 'medium' },
            { area: 'Presentation skills', priority: 'low' }
        ],

        mockData: true
    };
};

const generateMockFeedback = (reviewId) => {
    const feedbackTypes = ['manager', 'peer', 'self', 'subordinate'];
    const feedbacks = Array.from({ length: Math.floor(Math.random() * 4) + 2 }, (_, i) => ({
        id: i + 1,
        reviewId,
        reviewerId: `REV${Math.floor(Math.random() * 1000)}`,
        reviewerName: ['Alex Morgan', 'Taylor Swift', 'Chris Evans', 'Emma Stone'][Math.floor(Math.random() * 4)],
        reviewerRole: feedbackTypes[Math.floor(Math.random() * feedbackTypes.length)],
        feedback: `This is sample feedback ${i + 1}. Employee shows strong potential in their role and has made significant contributions to the team.`,
        rating: Math.floor(Math.random() * 5) + 1,
        submittedAt: new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000).toISOString(),
        isAnonymous: Math.random() > 0.7
    }));

    return {
        reviewId,
        feedbacks,
        totalFeedbacks: feedbacks.length,
        averageRating: parseFloat((feedbacks.reduce((sum, fb) => sum + fb.rating, 0) / feedbacks.length).toFixed(1)),
        summary: {
            positive: feedbacks.filter(fb => fb.rating >= 4).length,
            neutral: feedbacks.filter(fb => fb.rating === 3).length,
            constructive: feedbacks.filter(fb => fb.rating <= 2).length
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

export const performanceAPI = {
    // Get all performance reviews with mock fallback
    getAll: async () => {
        if (isDevelopment) {
            console.log('Mock: Fetching all performance reviews');
            const reviews = generateMockPerformanceReviews(25);

            const statusCounts = reviews.reduce((acc, review) => {
                if (!acc[review.status]) acc[review.status] = 0;
                acc[review.status]++;
                return acc;
            }, {});

            const averageScore = parseFloat((
                reviews.reduce((sum, review) => sum + review.overallScore, 0) / reviews.length
            ).toFixed(1));

            return {
                reviews,
                total: reviews.length,
                summary: {
                    averageScore,
                    pendingReviews: reviews.filter(r => r.status === 'in-progress').length,
                    completedReviews: reviews.filter(r => r.status === 'completed').length,
                    overdueReviews: reviews.filter(r =>
                        new Date(r.dueDate) < new Date() && r.status !== 'completed'
                    ).length
                },
                statusCounts,
                mockData: true
            };
        }

        return safeApiCall(
            () => axiosInstance.get('/performance'),
            () => {
                const reviews = generateMockPerformanceReviews(25);
                return { reviews, total: reviews.length, mockData: true };
            }
        );
    },

    // Get review by ID with mock fallback
    getById: async (id) => {
        if (isDevelopment) {
            console.log('Mock: Fetching performance review by ID', id);
            const review = generateMockPerformanceReview(id);

            // Add detailed feedback
            review.feedbacks = generateMockFeedback(id).feedbacks;

            // Add history
            review.history = [
                { action: 'Review created', by: review.reviewerName, at: review.createdAt },
                { action: 'Self-assessment submitted', by: review.employeeName, at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() },
                { action: 'Manager feedback submitted', by: review.reviewerName, at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
                { action: 'Review completed', by: 'HR Manager', at: new Date().toISOString() }
            ];

            // Add attachments
            review.attachments = [
                { id: 1, name: 'Self-Assessment.pdf', type: 'document', uploadedBy: review.employeeName },
                { id: 2, name: 'Peer Feedback Summary.xlsx', type: 'spreadsheet', uploadedBy: 'HR Department' }
            ];

            return review;
        }

        return safeApiCall(
            () => axiosInstance.get(`/performance/${id}`),
            () => {
                const review = generateMockPerformanceReview(id);
                return { ...review, mockData: true };
            }
        );
    },

    // Create performance review with mock fallback
    create: async (reviewData) => {
        if (isDevelopment) {
            console.log('Mock: Creating performance review', reviewData);
            const newReview = {
                ...reviewData,
                id: `REV${Date.now()}`,
                reviewId: `PERF-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`,
                status: 'draft',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                overallScore: 0,
                rating: 'Pending'
            };

            return {
                success: true,
                message: 'Performance review created successfully (Mock Data)',
                review: newReview,
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.post('/performance', reviewData);
            return response.data;
        } catch (error) {
            console.warn('Create performance review API failed, returning mock response');
            return {
                success: true,
                message: 'Performance review created successfully (Mock)',
                review: {
                    ...reviewData,
                    id: `REV${Date.now()}`,
                    createdAt: new Date().toISOString(),
                    mockData: true
                },
                mockData: true
            };
        }
    },

    // Update performance review with mock fallback
    update: async (id, reviewData) => {
        if (isDevelopment) {
            console.log('Mock: Updating performance review', id, reviewData);
            return {
                success: true,
                message: 'Performance review updated successfully (Mock Data)',
                review: {
                    ...generateMockPerformanceReview(id),
                    ...reviewData,
                    updatedAt: new Date().toISOString()
                },
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.put(`/performance/${id}`, reviewData);
            return response.data;
        } catch (error) {
            console.warn('Update performance review API failed, returning mock response');
            return {
                success: true,
                message: 'Performance review updated successfully (Mock)',
                review: {
                    ...reviewData,
                    id,
                    updatedAt: new Date().toISOString(),
                    mockData: true
                },
                mockData: true
            };
        }
    },

    // Delete performance review with mock fallback
    delete: async (id) => {
        if (isDevelopment) {
            console.log('Mock: Deleting performance review', id);
            return {
                success: true,
                message: 'Performance review deleted successfully (Mock Data)',
                mockData: true
            };
        }

        try {
            await axiosInstance.delete(`/performance/${id}`);
            return { success: true, message: 'Performance review deleted successfully' };
        } catch (error) {
            console.warn('Delete performance review API failed, returning mock response');
            return {
                success: true,
                message: 'Performance review deleted successfully (Mock)',
                mockData: true
            };
        }
    },

    // Get employee reviews with mock fallback
    getEmployeeReviews: async (employeeId) => {
        if (isDevelopment) {
            console.log('Mock: Fetching employee reviews', employeeId);
            return generateMockEmployeeReviews(employeeId);
        }

        return safeApiCall(
            () => axiosInstance.get(`/performance/employee/${employeeId}`),
            () => generateMockEmployeeReviews(employeeId)
        );
    },

    // Submit feedback with mock fallback
    submitFeedback: async (reviewId, feedbackData) => {
        if (isDevelopment) {
            console.log('Mock: Submitting feedback', { reviewId, feedbackData });

            return {
                success: true,
                message: 'Feedback submitted successfully (Mock Data)',
                feedback: {
                    id: Date.now(),
                    reviewId,
                    ...feedbackData,
                    submittedAt: new Date().toISOString(),
                    reviewerName: 'Current User'
                },
                review: generateMockPerformanceReview(reviewId),
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.post(`/performance/${reviewId}/feedback`, feedbackData);
            return response.data;
        } catch (error) {
            console.warn('Submit feedback API failed, returning mock response');
            return {
                success: true,
                message: 'Feedback submitted successfully (Mock)',
                feedback: {
                    ...feedbackData,
                    reviewId,
                    submittedAt: new Date().toISOString(),
                    mockData: true
                },
                mockData: true
            };
        }
    },

    // Get performance metrics with mock fallback
    getMetrics: async (employeeId) => {
        if (isDevelopment) {
            console.log('Mock: Fetching performance metrics', employeeId);
            return generateMockPerformanceMetrics(employeeId);
        }

        return safeApiCall(
            () => axiosInstance.get(`/performance/metrics/${employeeId}`),
            () => generateMockPerformanceMetrics(employeeId)
        );
    },

    // Additional utility methods with mock fallback
    getPerformanceStats: async (department = null, period = 'quarter') => {
        if (isDevelopment) {
            console.log('Mock: Fetching performance statistics', { department, period });

            const reviews = generateMockPerformanceReviews(100);
            const filteredReviews = department
                ? reviews.filter(review => review.department === department)
                : reviews;

            const averageScore = parseFloat((
                filteredReviews.reduce((sum, review) => sum + review.overallScore, 0) / filteredReviews.length
            ).toFixed(1));

            const scoreDistribution = {
                'Excellent (4.5-5.0)': filteredReviews.filter(r => r.overallScore >= 4.5).length,
                'Very Good (4.0-4.4)': filteredReviews.filter(r => r.overallScore >= 4.0 && r.overallScore < 4.5).length,
                'Good (3.0-3.9)': filteredReviews.filter(r => r.overallScore >= 3.0 && r.overallScore < 4.0).length,
                'Needs Improvement (2.0-2.9)': filteredReviews.filter(r => r.overallScore >= 2.0 && r.overallScore < 3.0).length,
                'Unsatisfactory (1.0-1.9)': filteredReviews.filter(r => r.overallScore < 2.0).length
            };

            const competencyAverages = [
                { competency: 'Technical Skills', average: 4.2, trend: '+0.3' },
                { competency: 'Communication', average: 3.8, trend: '+0.1' },
                { competency: 'Teamwork', average: 4.5, trend: '+0.2' },
                { competency: 'Problem Solving', average: 4.1, trend: '+0.4' },
                { competency: 'Leadership', average: 3.9, trend: '+0.2' }
            ];

            return {
                period,
                department,
                summary: {
                    totalReviews: filteredReviews.length,
                    averageScore,
                    completionRate: Math.floor(Math.random() * 20) + 80, // 80-100%
                    overdueReviews: Math.floor(filteredReviews.length * 0.15)
                },
                scoreDistribution,
                competencyAverages,
                topPerformers: filteredReviews
                    .sort((a, b) => b.overallScore - a.overallScore)
                    .slice(0, 5)
                    .map(review => ({
                        employeeId: review.employeeId,
                        employeeName: review.employeeName,
                        department: review.department,
                        score: review.overallScore,
                        rating: review.rating
                    })),
                departmentComparison: [
                    { department: 'Engineering', averageScore: 4.3, reviews: 45 },
                    { department: 'Sales', averageScore: 4.1, reviews: 35 },
                    { department: 'Marketing', averageScore: 4.0, reviews: 25 },
                    { department: 'HR', averageScore: 4.4, reviews: 15 },
                    { department: 'Finance', averageScore: 4.2, reviews: 25 }
                ].filter(dept => !department || dept.department === department),
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.get('/performance/stats', {
                params: { department, period }
            });
            return response.data;
        } catch (error) {
            console.warn('Performance stats API failed, returning mock data');
            return {
                period,
                averageScore: 4.1,
                totalReviews: 145,
                mockData: true
            };
        }
    },

    // Schedule performance reviews
    scheduleReviews: async (employeeIds, reviewType, dueDate) => {
        if (isDevelopment) {
            console.log('Mock: Scheduling performance reviews', { employeeIds, reviewType, dueDate });

            const scheduledReviews = employeeIds.map((employeeId, index) => {
                const review = generateMockPerformanceReview(Date.now() + index, employeeId);
                review.reviewType = reviewType;
                review.dueDate = dueDate;
                review.status = 'draft';
                return review;
            });

            return {
                success: true,
                message: `${employeeIds.length} performance reviews scheduled successfully (Mock Data)`,
                scheduledCount: scheduledReviews.length,
                reviews: scheduledReviews,
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.post('/performance/schedule', {
                employeeIds,
                reviewType,
                dueDate
            });
            return response.data;
        } catch (error) {
            console.warn('Schedule reviews API failed, returning mock response');
            return {
                success: true,
                message: 'Performance reviews scheduled successfully (Mock)',
                scheduledCount: employeeIds.length,
                mockData: true
            };
        }
    }
};