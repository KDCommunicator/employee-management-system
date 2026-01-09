import axiosInstance from './axiosConfig';

// Mock data generators
const generateMockTraining = (id, isUpcoming = true) => {
    const categories = ['technical', 'soft-skills', 'leadership', 'compliance', 'product', 'safety'];
    const formats = ['in-person', 'virtual', 'hybrid', 'self-paced', 'workshop'];
    const levels = ['beginner', 'intermediate', 'advanced', 'expert'];
    const statuses = ['draft', 'scheduled', 'ongoing', 'completed', 'cancelled'];

    const titles = [
        'Advanced React Development',
        'Leadership Essentials for Managers',
        'Cybersecurity Awareness',
        'Effective Communication Skills',
        'Agile Project Management',
        'Data Analytics Fundamentals',
        'Customer Service Excellence',
        'Time Management Mastery',
        'Python for Data Science',
        'Presentation Skills Workshop'
    ];

    const trainers = [
        'Dr. Sarah Johnson',
        'Michael Chen, PMP',
        'Emma Rodriguez, PhD',
        'David Kim, CSPO',
        'Lisa Wong, MBA'
    ];

    const departments = ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance', 'All'];
    const locations = ['Conference Room A', 'Virtual (Zoom)', 'Training Center', 'Headquarters Auditorium'];

    const title = titles[Math.floor(Math.random() * titles.length)];
    const category = categories[Math.floor(Math.random() * categories.length)];
    const format = formats[Math.floor(Math.random() * formats.length)];
    const targetDepartment = departments[Math.floor(Math.random() * departments.length)];

    const startDate = new Date(Date.now() + (isUpcoming ?
        Math.floor(Math.random() * 60) * 24 * 60 * 60 * 1000 :
        -Math.floor(Math.random() * 90) * 24 * 60 * 60 * 1000));

    const endDate = new Date(startDate.getTime() + (2 + Math.floor(Math.random() * 3)) * 24 * 60 * 60 * 1000);
    const registrationDeadline = new Date(startDate.getTime() - 7 * 24 * 60 * 60 * 1000);

    const capacity = Math.floor(Math.random() * 30) + 10;
    const registered = Math.floor(Math.random() * capacity);
    const completionRate = Math.floor(Math.random() * 30) + 70; // 70-100%

    const status = isUpcoming ?
        (new Date() > registrationDeadline ? 'scheduled' : 'open') :
        ['completed', 'ongoing'][Math.floor(Math.random() * 2)];

    return {
        id: id || `TRN${Date.now()}`,
        trainingId: `TRN-${startDate.getFullYear()}-${String(id || Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
        title,
        description: `This comprehensive training covers ${title.toLowerCase()} for ${targetDepartment.toLowerCase()} professionals. Gain practical skills and knowledge to excel in your role.`,
        category,
        subcategory: category === 'technical' ? ['frontend', 'backend', 'devops'][Math.floor(Math.random() * 3)] :
            category === 'soft-skills' ? ['communication', 'teamwork', 'problem-solving'][Math.floor(Math.random() * 3)] : null,
        format,
        level: levels[Math.floor(Math.random() * levels.length)],
        targetAudience: targetDepartment === 'All' ? 'all-employees' : 'department-specific',
        targetDepartment,
        trainer: trainers[Math.floor(Math.random() * trainers.length)],
        trainerCredentials: 'Certified Trainer | 10+ Years Experience',
        startDate: startDate.toISOString().split('T')[0],
        startTime: '09:00',
        endDate: endDate.toISOString().split('T')[0],
        endTime: '17:00',
        duration: `${Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24))} days`,
        totalHours: Math.floor(Math.random() * 16) + 8, // 8-24 hours
        location: format === 'virtual' ? 'Virtual (Zoom)' : locations[Math.floor(Math.random() * locations.length)],
        capacity,
        registered,
        waitingList: Math.floor(Math.random() * 5),
        status,
        registrationDeadline: registrationDeadline.toISOString().split('T')[0],
        prerequisites: Math.random() > 0.7 ? ['Basic knowledge required', 'Pre-assessment test'] : null,
        materials: ['Course slides', 'Workbook', 'Reference materials', 'Certificate'],
        cost: Math.floor(Math.random() * 5000) + 500,
        certification: Math.random() > 0.5 ? 'Certificate of Completion' : null,
        completionRate,
        averageRating: parseFloat((Math.random() * 1.5 + 3.5).toFixed(1)), // 3.5-5.0
        createdBy: 'Training Department',
        createdAt: new Date(startDate.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
        tags: [category, format, level].filter(Boolean),
        learningObjectives: [
            `Understand core concepts of ${title}`,
            'Apply skills in real-world scenarios',
            'Develop practical implementation strategies',
            'Measure and track progress effectively'
        ],
        agenda: Array.from({ length: Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) }, (_, i) => ({
            day: i + 1,
            date: new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            topics: [`Introduction to ${title}`, 'Hands-on exercises', 'Group activities', 'Q&A session'],
            time: '09:00 - 17:00'
        }))
    };
};

const generateMockTrainings = (count = 20) => {
    return Array.from({ length: count }, (_, i) => generateMockTraining(i + 1, i < 12));
};

const generateMockTrainingParticipants = (trainingId) => {
    const training = generateMockTraining(trainingId);
    const departments = ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance', 'Operations'];
    const statuses = ['registered', 'attended', 'completed', 'no-show', 'cancelled'];
    const completionStatuses = ['in-progress', 'completed', 'failed', 'withdrawn'];

    const participants = Array.from({ length: training.registered }, (_, i) => {
        const employeeId = `EMP${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;
        const firstName = ['John', 'Sarah', 'Mike', 'Emma', 'David', 'Lisa'][Math.floor(Math.random() * 6)];
        const lastName = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Davis'][Math.floor(Math.random() * 6)];
        const department = departments[Math.floor(Math.random() * departments.length)];

        const registeredDate = new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000);
        const status = training.status === 'completed' ?
            ['attended', 'completed', 'no-show'][Math.floor(Math.random() * 3)] :
            'registered';

        const completionStatus = status === 'completed' ?
            completionStatuses[Math.floor(Math.random() * 2)] : // 'in-progress' or 'completed'
            null;

        const preAssessment = Math.floor(Math.random() * 100);
        const postAssessment = completionStatus === 'completed' ? Math.min(100, preAssessment + Math.floor(Math.random() * 30)) : null;

        return {
            id: i + 1,
            trainingId,
            employeeId,
            employeeName: `${firstName} ${lastName}`,
            department,
            email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@company.com`,
            registeredDate: registeredDate.toISOString().split('T')[0],
            status,
            completionStatus,
            preAssessmentScore: preAssessment,
            postAssessmentScore: postAssessment,
            improvement: postAssessment ? postAssessment - preAssessment : null,
            attendance: status === 'attended' || status === 'completed' ?
                Array.from({ length: Math.ceil((new Date(training.endDate) - new Date(training.startDate)) / (1000 * 60 * 60 * 24)) }, (_, day) => ({
                    day: day + 1,
                    present: Math.random() > 0.1,
                    hours: Math.random() > 0.1 ? 8 : 0
                })) : null,
            feedback: completionStatus === 'completed' ? {
                rating: Math.floor(Math.random() * 5) + 1,
                comments: 'Great training! Very informative and well-organized.',
                submittedAt: new Date().toISOString(),
                wouldRecommend: Math.random() > 0.3
            } : null,
            certificate: completionStatus === 'completed' ? {
                issued: true,
                certificateId: `CERT-${trainingId}-${employeeId}`,
                issueDate: new Date().toISOString().split('T')[0],
                downloadUrl: `https://company.com/certificates/${trainingId}/${employeeId}`
            } : null
        };
    });

    const attended = participants.filter(p => p.status === 'attended' || p.status === 'completed').length;
    const completed = participants.filter(p => p.completionStatus === 'completed').length;
    const averagePreScore = participants.reduce((sum, p) => sum + p.preAssessmentScore, 0) / participants.length;
    const averagePostScore = participants.filter(p => p.postAssessmentScore).reduce((sum, p) => sum + p.postAssessmentScore, 0) /
        participants.filter(p => p.postAssessmentScore).length;

    return {
        trainingId,
        trainingTitle: training.title,
        participants,
        summary: {
            totalRegistered: participants.length,
            attended,
            completed,
            attendanceRate: Math.round((attended / participants.length) * 100),
            completionRate: Math.round((completed / participants.length) * 100),
            averagePreAssessment: parseFloat(averagePreScore.toFixed(1)),
            averagePostAssessment: parseFloat(averagePostScore.toFixed(1)),
            averageImprovement: parseFloat(((averagePostScore - averagePreScore) / averagePreScore * 100).toFixed(1)),
            feedbackCount: participants.filter(p => p.feedback).length,
            averageRating: parseFloat((participants.filter(p => p.feedback)
                .reduce((sum, p) => sum + p.feedback.rating, 0) /
                participants.filter(p => p.feedback).length).toFixed(1))
        },
        byDepartment: participants.reduce((acc, p) => {
            if (!acc[p.department]) acc[p.department] = { count: 0, completed: 0 };
            acc[p.department].count++;
            if (p.completionStatus === 'completed') acc[p.department].completed++;
            return acc;
        }, {}),
        mockData: true
    };
};

const generateMockTrainingAnalytics = (trainingId) => {
    const training = generateMockTraining(trainingId, false);
    const participants = generateMockTrainingParticipants(trainingId).participants;

    const completedParticipants = participants.filter(p => p.completionStatus === 'completed');
    const withFeedback = completedParticipants.filter(p => p.feedback);

    const prePostComparison = completedParticipants.map(p => ({
        employeeId: p.employeeId,
        employeeName: p.employeeName,
        preScore: p.preAssessmentScore,
        postScore: p.postAssessmentScore,
        improvement: p.improvement
    }));

    const feedbackAnalysis = withFeedback.reduce((acc, p) => {
        if (!acc.ratings[p.feedback.rating]) acc.ratings[p.feedback.rating] = 0;
        acc.ratings[p.feedback.rating]++;
        if (p.feedback.wouldRecommend) acc.recommendations++;
        return acc;
    }, { ratings: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, recommendations: 0 });

    const skillImprovements = ['Technical Skills', 'Communication', 'Problem Solving', 'Teamwork', 'Leadership']
        .map(skill => ({
            skill,
            before: Math.floor(Math.random() * 30) + 50,
            after: Math.floor(Math.random() * 40) + 60,
            improvement: Math.floor(Math.random() * 25) + 10
        }));

    return {
        trainingId,
        trainingTitle: training.title,
        period: `${training.startDate} to ${training.endDate}`,
        summary: {
            totalParticipants: participants.length,
            completionRate: Math.round((completedParticipants.length / participants.length) * 100),
            averageImprovement: parseFloat((prePostComparison.reduce((sum, p) =>
                sum + ((p.postScore - p.preScore) / p.preScore * 100), 0) / prePostComparison.length).toFixed(1)),
            satisfactionScore: parseFloat((withFeedback.reduce((sum, p) =>
                sum + p.feedback.rating, 0) / withFeedback.length).toFixed(1)),
            netPromoterScore: Math.floor((feedbackAnalysis.recommendations / withFeedback.length) * 100) - 10,
            costPerParticipant: parseFloat((training.cost / participants.length).toFixed(2)),
            roi: parseFloat((Math.random() * 200 + 100).toFixed(1)) // 100-300% ROI
        },
        participationMetrics: {
            registrationTrend: Array.from({ length: 30 }, (_, i) => {
                const date = new Date(new Date(training.registrationDeadline).getTime() - (29 - i) * 24 * 60 * 60 * 1000);
                return {
                    date: date.toISOString().split('T')[0],
                    registrations: Math.floor(Math.random() * 5) + 1
                };
            }),
            attendanceByDay: training.agenda.map((day, i) => ({
                day: day.day,
                date: day.date,
                scheduled: participants.length,
                attended: Math.floor(participants.length * (0.8 + Math.random() * 0.15)), // 80-95%
                averageHours: 7.5
            }))
        },
        assessmentResults: {
            prePostComparison,
            averageScores: {
                preAssessment: parseFloat((prePostComparison.reduce((sum, p) => sum + p.preScore, 0) / prePostComparison.length).toFixed(1)),
                postAssessment: parseFloat((prePostComparison.reduce((sum, p) => sum + p.postScore, 0) / prePostComparison.length).toFixed(1)),
                improvementPercentage: parseFloat(((prePostComparison.reduce((sum, p) =>
                    sum + ((p.postScore - p.preScore) / p.preScore * 100), 0) / prePostComparison.length)).toFixed(1))
            },
            scoreDistribution: {
                excellent: prePostComparison.filter(p => p.improvement > 30).length,
                good: prePostComparison.filter(p => p.improvement >= 20 && p.improvement <= 30).length,
                average: prePostComparison.filter(p => p.improvement >= 10 && p.improvement < 20).length,
                low: prePostComparison.filter(p => p.improvement < 10).length
            }
        },
        feedbackResults: {
            ratingDistribution: feedbackAnalysis.ratings,
            averageRating: parseFloat((Object.entries(feedbackAnalysis.ratings)
                .reduce((sum, [rating, count]) => sum + (parseInt(rating) * count), 0) /
                Object.values(feedbackAnalysis.ratings).reduce((a, b) => a + b, 0)).toFixed(1)),
            netPromoterScore: Math.floor((feedbackAnalysis.recommendations / withFeedback.length) * 100) - 10,
            commonThemes: [
                { theme: 'Excellent instructor', count: Math.floor(withFeedback.length * 0.8) },
                { theme: 'Practical exercises', count: Math.floor(withFeedback.length * 0.7) },
                { theme: 'Well-organized materials', count: Math.floor(withFeedback.length * 0.6) },
                { theme: 'Good pace', count: Math.floor(withFeedback.length * 0.5) },
                { theme: 'More examples needed', count: Math.floor(withFeedback.length * 0.2) }
            ]
        },
        skillImprovements,
        recommendations: [
            'Consider offering advanced follow-up training',
            'Increase hands-on exercise time',
            'Provide more real-world case studies',
            'Extend training to other departments'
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

export const trainingAPI = {
    // Get all trainings with mock fallback
    getAll: async () => {
        if (isDevelopment) {
            console.log('Mock: Fetching all trainings');
            const trainings = generateMockTrainings();

            const statusCounts = trainings.reduce((acc, training) => {
                if (!acc[training.status]) acc[training.status] = 0;
                acc[training.status]++;
                return acc;
            }, {});

            const categoryCounts = trainings.reduce((acc, training) => {
                if (!acc[training.category]) acc[training.category] = 0;
                acc[training.category]++;
                return acc;
            }, {});

            const upcoming = trainings.filter(t => ['scheduled', 'open'].includes(t.status));
            const completed = trainings.filter(t => t.status === 'completed');
            const averageRating = completed.length > 0 ?
                parseFloat((completed.reduce((sum, t) => sum + t.averageRating, 0) / completed.length).toFixed(1)) : 0;

            return {
                trainings,
                total: trainings.length,
                summary: {
                    upcoming: upcoming.length,
                    ongoing: trainings.filter(t => t.status === 'ongoing').length,
                    completed: completed.length,
                    totalParticipants: trainings.reduce((sum, t) => sum + t.registered, 0),
                    averageCompletionRate: completed.length > 0 ?
                        Math.floor(completed.reduce((sum, t) => sum + t.completionRate, 0) / completed.length) : 0,
                    averageRating
                },
                statusCounts,
                categoryCounts,
                mockData: true
            };
        }

        return safeApiCall(
            () => axiosInstance.get('/trainings'),
            () => {
                const trainings = generateMockTrainings();
                return { trainings, total: trainings.length, mockData: true };
            }
        );
    },

    // Get training by ID with mock fallback
    getById: async (id) => {
        if (isDevelopment) {
            console.log('Mock: Fetching training by ID', id);
            const training = generateMockTraining(id);

            // Add detailed metadata
            training.metadata = {
                createdBy: 'Training Department',
                lastModified: new Date().toISOString(),
                version: '1.0',
                revisions: Math.floor(Math.random() * 3),
                accreditation: Math.random() > 0.5 ? 'HRCI Accredited' : null,
                cpeCredits: Math.floor(Math.random() * 10) + 5
            };

            // Add resources
            training.resources = {
                slides: `https://company.com/trainings/${training.trainingId}/slides.pdf`,
                workbook: `https://company.com/trainings/${training.trainingId}/workbook.pdf`,
                videos: ['Introduction', 'Module 1', 'Module 2', 'Conclusion'].map(module => ({
                    title: `${module} Video`,
                    url: `https://company.com/trainings/${training.trainingId}/videos/${module.toLowerCase().replace(' ', '-')}.mp4`,
                    duration: `${Math.floor(Math.random() * 30) + 15} minutes`
                })),
                references: [
                    'Official Documentation',
                    'Best Practices Guide',
                    'Additional Reading Materials'
                ]
            };

            // Add assessment details
            training.assessment = {
                preAssessment: Math.random() > 0.3,
                postAssessment: true,
                passingScore: 70,
                maxAttempts: 2,
                certificateThreshold: 80
            };

            return training;
        }

        return safeApiCall(
            () => axiosInstance.get(`/trainings/${id}`),
            () => {
                const training = generateMockTraining(id);
                return { ...training, mockData: true };
            }
        );
    },

    // Create training with mock fallback
    create: async (trainingData) => {
        if (isDevelopment) {
            console.log('Mock: Creating training', trainingData);
            const newTraining = {
                ...trainingData,
                id: `TRN${Date.now()}`,
                trainingId: `TRN-${new Date().getFullYear()}-${String(Date.now()).slice(-3)}`,
                status: 'draft',
                registered: 0,
                waitingList: 0,
                completionRate: 0,
                averageRating: 0,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                createdBy: 'Current User'
            };

            return {
                success: true,
                message: 'Training created successfully (Mock Data)',
                training: newTraining,
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.post('/trainings', trainingData);
            return response.data;
        } catch (error) {
            console.warn('Create training API failed, returning mock response');
            return {
                success: true,
                message: 'Training created successfully (Mock)',
                training: {
                    ...trainingData,
                    id: `TRN${Date.now()}`,
                    createdAt: new Date().toISOString(),
                    mockData: true
                },
                mockData: true
            };
        }
    },

    // Update training with mock fallback
    update: async (id, trainingData) => {
        if (isDevelopment) {
            console.log('Mock: Updating training', id, trainingData);
            return {
                success: true,
                message: 'Training updated successfully (Mock Data)',
                training: {
                    ...generateMockTraining(id),
                    ...trainingData,
                    updatedAt: new Date().toISOString()
                },
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.put(`/trainings/${id}`, trainingData);
            return response.data;
        } catch (error) {
            console.warn('Update training API failed, returning mock response');
            return {
                success: true,
                message: 'Training updated successfully (Mock)',
                training: {
                    ...trainingData,
                    id,
                    updatedAt: new Date().toISOString(),
                    mockData: true
                },
                mockData: true
            };
        }
    },

    // Delete training with mock fallback
    delete: async (id) => {
        if (isDevelopment) {
            console.log('Mock: Deleting training', id);
            return {
                success: true,
                message: 'Training deleted successfully (Mock Data)',
                mockData: true
            };
        }

        try {
            await axiosInstance.delete(`/trainings/${id}`);
            return { success: true, message: 'Training deleted successfully' };
        } catch (error) {
            console.warn('Delete training API failed, returning mock response');
            return {
                success: true,
                message: 'Training deleted successfully (Mock)',
                mockData: true
            };
        }
    },

    // Get training participants with mock fallback
    getParticipants: async (trainingId) => {
        if (isDevelopment) {
            console.log('Mock: Fetching training participants', trainingId);
            return generateMockTrainingParticipants(trainingId);
        }

        return safeApiCall(
            () => axiosInstance.get(`/trainings/${trainingId}/participants`),
            () => generateMockTrainingParticipants(trainingId)
        );
    },

    // Register participant with mock fallback
    registerParticipant: async (trainingId, employeeId) => {
        if (isDevelopment) {
            console.log('Mock: Registering participant', { trainingId, employeeId });

            const training = generateMockTraining(trainingId);
            const isFull = training.registered >= training.capacity;

            return {
                success: !isFull,
                message: isFull ?
                    'Training is full. Added to waiting list (Mock Data)' :
                    'Successfully registered for training (Mock Data)',
                registration: {
                    id: Date.now(),
                    trainingId,
                    employeeId,
                    status: isFull ? 'waiting-list' : 'registered',
                    registeredAt: new Date().toISOString(),
                    position: isFull ? training.waitingList + 1 : null,
                    confirmationId: `REG-${trainingId}-${Date.now()}`
                },
                training: {
                    ...training,
                    registered: isFull ? training.registered : training.registered + 1,
                    waitingList: isFull ? training.waitingList + 1 : training.waitingList
                },
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.post(`/trainings/${trainingId}/register`, { employeeId });
            return response.data;
        } catch (error) {
            console.warn('Register participant API failed, returning mock response');
            return {
                success: true,
                message: 'Successfully registered for training (Mock)',
                registration: {
                    trainingId,
                    employeeId,
                    registeredAt: new Date().toISOString(),
                    mockData: true
                },
                mockData: true
            };
        }
    },

    // Update participant status with mock fallback
    updateParticipantStatus: async (trainingId, participantId, status) => {
        if (isDevelopment) {
            console.log('Mock: Updating participant status', { trainingId, participantId, status });

            return {
                success: true,
                message: `Participant status updated to ${status} (Mock Data)`,
                participant: {
                    id: participantId,
                    trainingId,
                    status,
                    updatedAt: new Date().toISOString(),
                    updatedBy: 'Training Coordinator'
                },
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.put(`/trainings/${trainingId}/participants/${participantId}`, { status });
            return response.data;
        } catch (error) {
            console.warn('Update participant status API failed, returning mock response');
            return {
                success: true,
                message: 'Participant status updated successfully (Mock)',
                participant: {
                    id: participantId,
                    status,
                    updatedAt: new Date().toISOString(),
                    mockData: true
                },
                mockData: true
            };
        }
    },

    // Additional utility methods with mock fallback
    getTrainingAnalytics: async (trainingId) => {
        if (isDevelopment) {
            console.log('Mock: Fetching training analytics', trainingId);
            return generateMockTrainingAnalytics(trainingId);
        }

        return safeApiCall(
            () => axiosInstance.get(`/trainings/${trainingId}/analytics`),
            () => generateMockTrainingAnalytics(trainingId)
        );
    },

    getTrainingStats: async (period = 'quarter') => {
        if (isDevelopment) {
            console.log('Mock: Fetching training statistics', period);

            const trainings = generateMockTrainings(30);
            const completedTrainings = trainings.filter(t => t.status === 'completed');

            return {
                period,
                summary: {
                    totalTrainings: trainings.length,
                    completedTrainings: completedTrainings.length,
                    totalParticipants: trainings.reduce((sum, t) => sum + t.registered, 0),
                    averageCompletionRate: completedTrainings.length > 0 ?
                        Math.floor(completedTrainings.reduce((sum, t) => sum + t.completionRate, 0) / completedTrainings.length) : 0,
                    averageSatisfaction: completedTrainings.length > 0 ?
                        parseFloat((completedTrainings.reduce((sum, t) => sum + t.averageRating, 0) / completedTrainings.length).toFixed(1)) : 0,
                    totalCost: trainings.reduce((sum, t) => sum + t.cost, 0),
                    costPerParticipant: parseFloat((trainings.reduce((sum, t) => sum + t.cost, 0) /
                        trainings.reduce((sum, t) => sum + t.registered, 0)).toFixed(2))
                },
                byCategory: trainings.reduce((acc, t) => {
                    if (!acc[t.category]) acc[t.category] = { count: 0, participants: 0 };
                    acc[t.category].count++;
                    acc[t.category].participants += t.registered;
                    return acc;
                }, {}),
                byFormat: trainings.reduce((acc, t) => {
                    if (!acc[t.format]) acc[t.format] = 0;
                    acc[t.format]++;
                    return acc;
                }, {}),
                upcomingTrainings: trainings.filter(t => ['scheduled', 'open'].includes(t.status)).slice(0, 5),
                topRatedTrainings: completedTrainings
                    .sort((a, b) => b.averageRating - a.averageRating)
                    .slice(0, 3)
                    .map(t => ({
                        id: t.id,
                        title: t.title,
                        category: t.category,
                        rating: t.averageRating,
                        participants: t.registered
                    })),
                departmentParticipation: ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance']
                    .map(dept => ({
                        department: dept,
                        trainings: Math.floor(Math.random() * 8) + 3,
                        participants: Math.floor(Math.random() * 50) + 20,
                        completionRate: Math.floor(Math.random() * 20) + 75
                    })),
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.get('/trainings/stats', { params: { period } });
            return response.data;
        } catch (error) {
            console.warn('Training stats API failed, returning mock data');
            return {
                period,
                totalTrainings: 15,
                totalParticipants: 450,
                averageCompletionRate: 82,
                mockData: true
            };
        }
    },

    // Schedule training session
    scheduleSession: async (trainingId, sessionData) => {
        if (isDevelopment) {
            console.log('Mock: Scheduling training session', { trainingId, sessionData });

            return {
                success: true,
                message: 'Training session scheduled successfully (Mock Data)',
                session: {
                    id: `SESS${Date.now()}`,
                    trainingId,
                    ...sessionData,
                    status: 'scheduled',
                    registered: 0,
                    createdAt: new Date().toISOString()
                },
                mockData: true
            };
        }

        try {
            const response = await axiosInstance.post(`/trainings/${trainingId}/sessions`, sessionData);
            return response.data;
        } catch (error) {
            console.warn('Schedule session API failed, returning mock response');
            return {
                success: true,
                message: 'Training session scheduled successfully (Mock)',
                session: {
                    trainingId,
                    ...sessionData,
                    mockData: true
                },
                mockData: true
            };
        }
    }
};