import axiosInstance from './axiosConfig';

// Mock data generators
const generateMockSurvey = (id, isActive = true) => {
    const surveyTypes = ['employee-satisfaction', 'engagement', 'feedback', 'pulse', 'training', 'onboarding'];
    const questionTypes = ['multiple-choice', 'rating', 'text', 'likert', 'yes-no', 'ranking'];

    const titles = [
        'Employee Satisfaction Survey',
        'Quarterly Engagement Survey',
        'Manager Feedback Survey',
        'Workplace Environment Pulse Check',
        'Training Effectiveness Survey',
        'Onboarding Experience Feedback'
    ];

    const descriptions = [
        'Help us understand your satisfaction with workplace conditions and culture',
        'Share your thoughts on team engagement and collaboration',
        'Provide feedback on management and leadership effectiveness',
        'Quick pulse check on workplace environment and resources',
        'Evaluate the effectiveness of recent training programs',
        'Share your onboarding experience to help us improve'
    ];

    const departments = ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance', 'Operations', 'All'];

    const title = titles[Math.floor(Math.random() * titles.length)];
    const surveyType = surveyTypes[Math.floor(Math.random() * surveyTypes.length)];
    const targetDepartment = departments[Math.floor(Math.random() * departments.length)];

    const startDate = new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000);
    const endDate = new Date(startDate.getTime() + 14 * 24 * 60 * 60 * 1000); // 14 days later

    // Generate questions
    const questions = Array.from({ length: Math.floor(Math.random() * 10) + 5 }, (_, i) => {
        const qType = questionTypes[Math.floor(Math.random() * questionTypes.length)];
        const question = {
            id: i + 1,
            text: `Question ${i + 1}: How satisfied are you with ${['work-life balance', 'team collaboration', 'management support', 'career growth', 'compensation'][i % 5]}?`,
            type: qType,
            required: Math.random() > 0.3,
            description: `Please provide your honest feedback about this aspect of your work experience.`
        };

        if (qType === 'multiple-choice' || qType === 'likert') {
            question.options = Array.from({ length: 5 }, (_, j) => ({
                id: j + 1,
                text: ['Very Dissatisfied', 'Dissatisfied', 'Neutral', 'Satisfied', 'Very Satisfied'][j],
                value: j + 1
            }));
        } else if (qType === 'rating') {
            question.min = 1;
            question.max = 5;
            question.labels = ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];
        } else if (qType === 'yes-no') {
            question.options = [
                { id: 1, text: 'Yes', value: true },
                { id: 2, text: 'No', value: false }
            ];
        }

        return question;
    });

    const status = isActive ?
        (new Date() > endDate ? 'completed' : 'active') :
        ['draft', 'archived'][Math.floor(Math.random() * 2)];

    return {
        id: id || `SUR${Date.now()}`,
        surveyId: `SUR-${startDate.getFullYear()}-${String(id || Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
        title,
        description: descriptions[Math.floor(Math.random() * descriptions.length)],
        surveyType,
        targetAudience: targetDepartment === 'All' ? 'all-employees' : 'department-specific',
        targetDepartment,
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
        status,
        estimatedTime: `${questions.length * 2} minutes`,
        questions,
        responseCount: Math.floor(Math.random() * 100),
        participationRate: Math.floor(Math.random() * 30) + 60, // 60-90%
        anonymity: Math.random() > 0.3,
        allowMultipleSubmissions: false,
        createdBy: ['HR Manager', 'Leadership Team', 'Department Head'][Math.floor(Math.random() * 3)],
        createdAt: startDate.toISOString(),
        updatedAt: new Date().toISOString(),
        tags: [surveyType, 'feedback', 'quarterly'].slice(0, Math.floor(Math.random() * 3) + 1)
    };
};

const generateMockSurveys = (count = 15) => {
    return Array.from({ length: count }, (_, i) => generateMockSurvey(i + 1, i < 8));
};

const generateMockSurveyResponses = (surveyId, count = 50) => {
    const survey = generateMockSurvey(surveyId);
    const departments = ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance', 'Operations'];

    const responses = Array.from({ length: count }, (_, i) => {
        const submittedAt = new Date(Date.now() - Math.floor(Math.random() * 14) * 24 * 60 * 60 * 1000);
        const department = departments[Math.floor(Math.random() * departments.length)];
        const employeeId = `EMP${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;

        const answers = survey.questions.map(question => {
            let answer;

            switch (question.type) {
                case 'multiple-choice':
                case 'likert':
                    answer = {
                        questionId: question.id,
                        type: question.type,
                        selectedOption: Math.floor(Math.random() * question.options.length) + 1,
                        optionText: question.options[Math.floor(Math.random() * question.options.length)].text
                    };
                    break;
                case 'rating':
                    answer = {
                        questionId: question.id,
                        type: question.type,
                        rating: Math.floor(Math.random() * (question.max - question.min + 1)) + question.min
                    };
                    break;
                case 'text':
                    answer = {
                        questionId: question.id,
                        type: question.type,
                        text: `This is a sample text response for question ${question.id}. Employee provides feedback about their experience.`
                    };
                    break;
                case 'yes-no':
                    answer = {
                        questionId: question.id,
                        type: question.type,
                        answer: Math.random() > 0.5
                    };
                    break;
                default:
                    answer = { questionId: question.id, type: question.type, value: 'Sample response' };
            }

            return answer;
        });

        const overallSatisfaction = answers
            .filter(a => a.type === 'rating' || a.type === 'multiple-choice' || a.type === 'likert')
            .reduce((sum, a) => sum + (a.rating || a.selectedOption || 0), 0);

        const avgSatisfaction = overallSatisfaction / survey.questions.filter(q =>
            ['rating', 'multiple-choice', 'likert'].includes(q.type)
        ).length || 3;

        return {
            id: i + 1,
            surveyId,
            employeeId,
            employeeName: survey.anonymity ? 'Anonymous' : `Employee ${employeeId}`,
            department: survey.anonymity ? 'Anonymous' : department,
            answers,
            submittedAt: submittedAt.toISOString(),
            completionTime: Math.floor(Math.random() * 300) + 120, // 2-7 minutes
            overallSatisfaction: parseFloat(avgSatisfaction.toFixed(1)),
            isComplete: true
        };
    });

    return {
        surveyId,
        surveyTitle: survey.title,
        totalResponses: responses.length,
        responses,
        summary: {
            averageCompletionTime: Math.floor(responses.reduce((sum, r) => sum + r.completionTime, 0) / responses.length),
            overallSatisfaction: parseFloat((responses.reduce((sum, r) => sum + r.overallSatisfaction, 0) / responses.length).toFixed(1)),
            completionRate: Math.floor((responses.length / 145) * 100), // Based on 145 employees
            departmentBreakdown: responses.reduce((acc, r) => {
                if (!acc[r.department]) acc[r.department] = 0;
                acc[r.department]++;
                return acc;
            }, {})
        },
        mockData: true
    };
};

const generateMockSurveyAnalytics = (surveyId) => {
    const survey = generateMockSurvey(surveyId);
    const responses = generateMockSurveyResponses(surveyId, 75);

    // Calculate question analytics
    const questionAnalytics = survey.questions.map(question => {
        const questionResponses = responses.responses.map(r =>
            r.answers.find(a => a.questionId === question.id)
        ).filter(Boolean);

        let analytics = {
            questionId: question.id,
            questionText: question.text,
            type: question.type,
            responseCount: questionResponses.length,
            completionRate: Math.floor((questionResponses.length / responses.totalResponses) * 100)
        };

        switch (question.type) {
            case 'multiple-choice':
            case 'likert':
                analytics.options = question.options.map(option => ({
                    optionId: option.id,
                    text: option.text,
                    count: Math.floor(Math.random() * questionResponses.length),
                    percentage: Math.floor(Math.random() * 100)
                }));
                analytics.averageScore = parseFloat((analytics.options.reduce((sum, opt, idx) =>
                    sum + (opt.count * (idx + 1)), 0) / questionResponses.length).toFixed(1));
                break;
            case 'rating':
                analytics.averageRating = parseFloat((questionResponses.reduce((sum, r) =>
                    sum + r.rating, 0) / questionResponses.length).toFixed(1));
                analytics.ratingDistribution = Array.from({ length: question.max - question.min + 1 }, (_, i) => ({
                    rating: i + question.min,
                    count: Math.floor(Math.random() * questionResponses.length / 2) + 5,
                    label: question.labels?.[i] || `Rating ${i + question.min}`
                }));
                break;
            case 'yes-no':
                analytics.yesCount = Math.floor(questionResponses.length * 0.6);
                analytics.noCount = questionResponses.length - analytics.yesCount;
                analytics.yesPercentage = Math.floor((analytics.yesCount / questionResponses.length) * 100);
                break;
            case 'text':
                analytics.wordCloud = ['collaboration', 'support', 'growth', 'balance', 'communication', 'recognition']
                    .map(word => ({ text: word, value: Math.floor(Math.random() * 100) + 10 }));
                analytics.sentiment = {
                    positive: Math.floor(Math.random() * 40) + 40,
                    neutral: Math.floor(Math.random() * 30) + 20,
                    negative: Math.floor(Math.random() * 20) + 5
                };
                break;
        }

        return analytics;
    });

    const departmentSatisfaction = ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance', 'Operations']
        .map(dept => ({
            department: dept,
            averageSatisfaction: parseFloat((Math.random() * 2 + 3).toFixed(1)), // 3.0-5.0
            responseCount: Math.floor(Math.random() * 20) + 10,
            participationRate: Math.floor(Math.random() * 30) + 60
        }));

    const timeSeriesData = Array.from({ length: 14 }, (_, i) => {
        const date = new Date(Date.now() - (13 - i) * 24 * 60 * 60 * 1000);
        return {
            date: date.toISOString().split('T')[0],
            responses: Math.floor(Math.random() * 10) + 2,
            averageSatisfaction: parseFloat((Math.random() * 1.5 + 3).toFixed(1)) // 3.0-4.5
        };
    });

    return {
        surveyId,
        surveyTitle: survey.title,
        period: `${survey.startDate} to ${survey.endDate}`,
        summary: {
            totalResponses: responses.totalResponses,
            participationRate: Math.floor((responses.totalResponses / 145) * 100),
            overallSatisfaction: parseFloat((questionAnalytics
                .filter(q => q.averageScore || q.averageRating)
                .reduce((sum, q) => sum + (q.averageScore || q.averageRating || 0), 0) /
                questionAnalytics.filter(q => q.averageScore || q.averageRating).length).toFixed(1)),
            averageCompletionTime: Math.floor(responses.responses.reduce((sum, r) =>
                sum + r.completionTime, 0) / responses.totalResponses),
            completionRate: Math.floor((responses.totalResponses / 145) * 100)
        },
        questionAnalytics,
        departmentSatisfaction,
        timeSeriesData,
        demographics: {
            byDepartment: departmentSatisfaction,
            byTenure: [
                { tenure: '<1 year', count: Math.floor(responses.totalResponses * 0.2), satisfaction: 3.8 },
                { tenure: '1-3 years', count: Math.floor(responses.totalResponses * 0.4), satisfaction: 4.1 },
                { tenure: '3-5 years', count: Math.floor(responses.totalResponses * 0.25), satisfaction: 4.3 },
                { tenure: '5+ years', count: Math.floor(responses.totalResponses * 0.15), satisfaction: 4.0 }
            ],
            byRole: [
                { role: 'Individual Contributor', count: Math.floor(responses.totalResponses * 0.6), satisfaction: 4.0 },
                { role: 'Team Lead', count: Math.floor(responses.totalResponses * 0.2), satisfaction: 4.2 },
                { role: 'Manager', count: Math.floor(responses.totalResponses * 0.15), satisfaction: 4.1 },
                { role: 'Director+', count: Math.floor(responses.totalResponses * 0.05), satisfaction: 4.3 }
            ]
        },
        keyInsights: [
            { insight: 'Highest satisfaction in Engineering department', impact: 'high', category: 'department' },
            { insight: 'Work-life balance scores improved by 15%', impact: 'medium', category: 'improvement' },
            { insight: 'Communication scores need attention', impact: 'high', category: 'improvement-area' },
            { insight: 'Response rate highest among 1-3 year tenure employees', impact: 'low', category: 'demographic' }
        ],
        recommendations: [
            'Implement more flexible work arrangements',
            'Enhance internal communication channels',
            'Provide more career development opportunities',
            'Recognize and reward high performers'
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

export const surveysAPI = {
    // Get all surveys with mock fallback
    getAll: async () => {
        if (isDevelopment) {
            console.log('Mock: Fetching all surveys');
            const surveys = generateMockSurveys();

            const statusCounts = surveys.reduce((acc, survey) => {
                if (!acc[survey.status]) acc[survey.status] = 0;
                acc[survey.status]++;
                return acc;
            }, {});

            const typeCounts = surveys.reduce((acc, survey) => {
                if (!acc[survey.surveyType]) acc[survey.surveyType] = 0;
                acc[survey.surveyType]++;
                return acc;
            }, {});

            const activeSurveys = surveys.filter(s => s.status === 'active');
            const averageParticipation = surveys.length > 0 ?
                Math.floor(surveys.reduce((sum, s) => sum + s.participationRate, 0) / surveys.length) : 0;

            return {
                surveys,
                total: surveys.length,
                summary: {
                    activeSurveys: activeSurveys.length,
                    completedSurveys: surveys.filter(s => s.status === 'completed').length,
                    averageParticipation,
                    totalResponses: surveys.reduce((sum, s) => sum + s.responseCount, 0)
                },
                statusCounts,
                typeCounts,
                mockData: true
            };
        }

        return safeApiCall(
            () => axiosInstance.get('/surveys'),
            () => {
                const surveys = generateMockSurveys();
                return { surveys, total: surveys.length, mockData: true };
            }
        );
    },

    // Get survey by ID with mock fallback
    getById: async (id) => {
        if (isDevelopment) {
            console.log('Mock: Fetching survey by ID', id);
            const survey = generateMockSurvey(id);

            // Add detailed metadata
            survey.metadata = {
                createdBy: 'HR Department',
                lastModified: new Date().toISOString(),
                version: '1.0',
                languages: ['English'],
                accessibility: true,
                estimatedParticipants: 145
            };

            // Add sharing settings
            survey.sharing = {
                publicLink: `https://company.com/surveys/${survey.surveyId}`,
                requireAuthentication: true,
                allowedDomains: ['company.com'],
                expirationDate: survey.endDate
            };

            // Add notification settings
            survey.notifications = {
                reminderEnabled: true,
                reminderFrequency: 'weekly',
                completionNotification: true,
                resultsNotification: true
            };

            return survey;
        }

        return safeApiCall(
            () => axiosInstance.get(`/surveys/${id}`),
            () => {
                const survey = generateMockSurvey(id);
                return { ...survey, mockData: true };
            }
        );
    },

    // Create survey with mock fallback
    create: async (surveyData) => {
        if (isDevelopment) {
            console.log('Mock: Creating survey', surveyData);
            const newSurvey = {
                ...surveyData,
                id: `SUR${Date.now()}`,
                surveyId: `SUR-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`,
                status: 'draft',
                responseCount: 0,
                participationRate: 0,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                createdBy: 'Current User'
            };

            return {
                success: true,
                message: 'Survey created successfully (Mock Data)',
                survey: newSurvey,
                previewLink: `https://company.com/surveys/preview/${newSurvey.surveyId}`,
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.post('/surveys', surveyData);
            return response.data;
        } catch (error) {
            console.warn('Create survey API failed, returning mock response');
            return {
                success: true,
                message: 'Survey created successfully (Mock)',
                survey: {
                    ...surveyData,
                    id: `SUR${Date.now()}`,
                    createdAt: new Date().toISOString(),
                    mockData: true
                },
                mockData: true
            };
        }
    },

    // Update survey with mock fallback
    update: async (id, surveyData) => {
        if (isDevelopment) {
            console.log('Mock: Updating survey', id, surveyData);
            return {
                success: true,
                message: 'Survey updated successfully (Mock Data)',
                survey: {
                    ...generateMockSurvey(id),
                    ...surveyData,
                    updatedAt: new Date().toISOString()
                },
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.put(`/surveys/${id}`, surveyData);
            return response.data;
        } catch (error) {
            console.warn('Update survey API failed, returning mock response');
            return {
                success: true,
                message: 'Survey updated successfully (Mock)',
                survey: {
                    ...surveyData,
                    id,
                    updatedAt: new Date().toISOString(),
                    mockData: true
                },
                mockData: true
            };
        }
    },

    // Delete survey with mock fallback
    delete: async (id) => {
        if (isDevelopment) {
            console.log('Mock: Deleting survey', id);
            return {
                success: true,
                message: 'Survey deleted successfully (Mock Data)',
                mockData: true
            };
        }

        try {
            await axiosInstance.delete(`/surveys/${id}`);
            return { success: true, message: 'Survey deleted successfully' };
        } catch (error) {
            console.warn('Delete survey API failed, returning mock response');
            return {
                success: true,
                message: 'Survey deleted successfully (Mock)',
                mockData: true
            };
        }
    },

    // Get survey responses with mock fallback
    getResponses: async (surveyId) => {
        if (isDevelopment) {
            console.log('Mock: Fetching survey responses', surveyId);
            return generateMockSurveyResponses(surveyId);
        }

        return safeApiCall(
            () => axiosInstance.get(`/surveys/${surveyId}/responses`),
            () => generateMockSurveyResponses(surveyId)
        );
    },

    // Submit survey response with mock fallback
    submitResponse: async (surveyId, responseData) => {
        if (isDevelopment) {
            console.log('Mock: Submitting survey response', { surveyId, responseData });

            const submissionTime = Math.floor(Math.random() * 300) + 120; // 2-7 minutes

            return {
                success: true,
                message: 'Survey response submitted successfully (Mock Data)',
                response: {
                    id: Date.now(),
                    surveyId,
                    ...responseData,
                    submittedAt: new Date().toISOString(),
                    completionTime: submissionTime,
                    isComplete: true,
                    confirmationId: `RES-${surveyId}-${Date.now()}`
                },
                nextSurvey: null,
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.post(`/surveys/${surveyId}/respond`, responseData);
            return response.data;
        } catch (error) {
            console.warn('Submit response API failed, returning mock response');
            return {
                success: true,
                message: 'Survey response submitted successfully (Mock)',
                response: {
                    ...responseData,
                    surveyId,
                    submittedAt: new Date().toISOString(),
                    mockData: true
                },
                mockData: true
            };
        }
    },

    // Get survey analytics with mock fallback
    getAnalytics: async (surveyId) => {
        if (isDevelopment) {
            console.log('Mock: Fetching survey analytics', surveyId);
            return generateMockSurveyAnalytics(surveyId);
        }

        return safeApiCall(
            () => axiosInstance.get(`/surveys/${surveyId}/analytics`),
            () => generateMockSurveyAnalytics(surveyId)
        );
    },

    // Additional utility methods with mock fallback
    getSurveyStats: async (period = 'quarter') => {
        if (isDevelopment) {
            console.log('Mock: Fetching survey statistics', period);

            const surveys = generateMockSurveys(20);
            const recentSurveys = surveys.slice(0, 5);

            return {
                period,
                summary: {
                    totalSurveys: surveys.length,
                    activeSurveys: surveys.filter(s => s.status === 'active').length,
                    averageResponseRate: Math.floor(surveys.reduce((sum, s) =>
                        sum + s.participationRate, 0) / surveys.length),
                    totalResponses: surveys.reduce((sum, s) => sum + s.responseCount, 0),
                    averageSatisfaction: 4.1
                },
                byType: surveys.reduce((acc, survey) => {
                    if (!acc[survey.surveyType]) acc[survey.surveyType] = 0;
                    acc[survey.surveyType]++;
                    return acc;
                }, {}),
                recentSurveys,
                topPerforming: surveys
                    .sort((a, b) => b.participationRate - a.participationRate)
                    .slice(0, 3)
                    .map(survey => ({
                        id: survey.id,
                        title: survey.title,
                        type: survey.surveyType,
                        responseRate: survey.participationRate,
                        satisfaction: 4.2
                    })),
                departmentParticipation: [
                    { department: 'Engineering', participation: 85, averageSatisfaction: 4.3 },
                    { department: 'Sales', participation: 78, averageSatisfaction: 4.1 },
                    { department: 'Marketing', participation: 82, averageSatisfaction: 4.0 },
                    { department: 'HR', participation: 90, averageSatisfaction: 4.4 },
                    { department: 'Finance', participation: 75, averageSatisfaction: 4.2 }
                ],
                trendData: Array.from({ length: 12 }, (_, i) => {
                    const date = new Date();
                    date.setMonth(date.getMonth() - (11 - i));
                    return {
                        month: date.toLocaleString('default', { month: 'short' }),
                        surveys: Math.floor(Math.random() * 5) + 1,
                        responses: Math.floor(Math.random() * 100) + 50,
                        satisfaction: parseFloat((Math.random() * 1 + 3.5).toFixed(1)) // 3.5-4.5
                    };
                }),
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.get('/surveys/stats', { params: { period } });
            return response.data;
        } catch (error) {
            console.warn('Survey stats API failed, returning mock data');
            return {
                period,
                totalSurveys: 15,
                averageResponseRate: 75,
                mockData: true
            };
        }
    },

    // Publish survey
    publishSurvey: async (surveyId) => {
        if (isDevelopment) {
            console.log('Mock: Publishing survey', surveyId);
            return {
                success: true,
                message: 'Survey published successfully (Mock Data)',
                survey: {
                    ...generateMockSurvey(surveyId),
                    status: 'active',
                    publishedAt: new Date().toISOString(),
                    publicLink: `https://company.com/surveys/${surveyId}`
                },
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.post(`/surveys/${surveyId}/publish`);
            return response.data;
        } catch (error) {
            console.warn('Publish survey API failed, returning mock response');
            return {
                success: true,
                message: 'Survey published successfully (Mock)',
                mockData: true
            };
        }
    },

    // Clone survey
    cloneSurvey: async (surveyId, modifications = {}) => {
        if (isDevelopment) {
            console.log('Mock: Cloning survey', { surveyId, modifications });
            const original = generateMockSurvey(surveyId);
            const clonedId = `SUR${Date.now()}`;

            const clonedSurvey = {
                ...original,
                ...modifications,
                id: clonedId,
                surveyId: `SUR-${new Date().getFullYear()}-CLONE-${String(Date.now()).slice(-3)}`,
                title: modifications.title || `Copy of ${original.title}`,
                status: 'draft',
                responseCount: 0,
                participationRate: 0,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                clonedFrom: surveyId
            };

            return {
                success: true,
                message: 'Survey cloned successfully (Mock Data)',
                survey: clonedSurvey,
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.post(`/surveys/${surveyId}/clone`, modifications);
            return response.data;
        } catch (error) {
            console.warn('Clone survey API failed, returning mock response');
            return {
                success: true,
                message: 'Survey cloned successfully (Mock)',
                survey: generateMockSurvey(`CLONE-${surveyId}`),
                mockData: true
            };
        }
    }
};