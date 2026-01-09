import { Calendar, Clock, Download, Filter, Pause, Play, TrendingUp, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { timetrackingAPI } from '../api/timetracking';
import LoadingSpinner from '../components/common/LoadingSpinner';
import DataTable from '../components/shared/DataTable';

const TimeTrackingPage = () => {
    const [timeEntries, setTimeEntries] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTimer, setActiveTimer] = useState(null);
    const [filters, setFilters] = useState({
        project: 'all',
        employee: 'all',
        dateRange: 'today',
        status: 'all'
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [entries, projectsData] = await Promise.all([
                timetrackingAPI.getAll(),
                timetrackingAPI.getProjects()
            ]);
            setTimeEntries(entries);
            setProjects(projectsData);
        } catch (error) {
            console.error('Error fetching time tracking data:', error);
        } finally {
            setLoading(false);
        }
    };

    const startTimer = (projectId, task = '') => {
        setActiveTimer({
            projectId,
            task,
            startTime: new Date().toISOString(),
            isRunning: true
        });
    };

    const stopTimer = () => {
        if (activeTimer) {
            // Save the time entry
            const endTime = new Date().toISOString();
            const duration = Math.round((new Date(endTime) - new Date(activeTimer.startTime)) / 1000 / 60); // in minutes

            // Here you would typically save to API
            console.log('Time entry:', { ...activeTimer, endTime, duration });

            setActiveTimer(null);
            fetchData(); // Refresh data
        }
    };

    const calculateTotalHours = (entries) => {
        return entries.reduce((total, entry) => total + (entry.duration || 0), 0) / 60;
    };

    const formatDuration = (minutes) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    };

    const filteredEntries = timeEntries.filter(entry => {
        if (filters.project !== 'all' && entry.projectId !== filters.project) return false;
        if (filters.employee !== 'all' && entry.employeeId !== filters.employee) return false;
        if (filters.status !== 'all' && entry.status !== filters.status) return false;
        return true;
    });

    if (loading) {
        return <LoadingSpinner />;
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Time Tracking</h1>
                    <p className="text-gray-600">Track and manage employee work hours</p>
                </div>
                <div className="flex space-x-3 mt-4 md:mt-0">
                    <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 flex items-center">
                        <Download className="h-4 w-4 mr-2" />
                        Export Timesheet
                    </button>
                </div>
            </div>

            {/* Timer Widget */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Active Timer</h2>
                {activeTimer ? (
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-3xl font-bold text-gray-800 mb-2">
                                {(() => {
                                    const now = new Date();
                                    const start = new Date(activeTimer.startTime);
                                    const diffMs = now - start;
                                    const diffMins = Math.floor(diffMs / 60000);
                                    const hours = Math.floor(diffMins / 60);
                                    const minutes = diffMins % 60;
                                    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
                                })()}
                            </div>
                            <p className="text-gray-600">Timer is running...</p>
                        </div>
                        <button
                            onClick={stopTimer}
                            className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 flex items-center"
                        >
                            <Pause className="h-5 w-5 mr-2" />
                            Stop Timer
                        </button>
                    </div>
                ) : (
                    <div className="text-center py-8">
                        <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-700 mb-2">No active timer</h3>
                        <p className="text-gray-500 mb-6">Start tracking your time on a project</p>
                        <button
                            onClick={() => startTimer('project-1', 'Development Work')}
                            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center mx-auto"
                        >
                            <Play className="h-5 w-5 mr-2" />
                            Start New Timer
                        </button>
                    </div>
                )}
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Filters</h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Project
                        </label>
                        <select
                            value={filters.project}
                            onChange={(e) => setFilters({ ...filters, project: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Projects</option>
                            {projects.map(project => (
                                <option key={project.id} value={project.id}>
                                    {project.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Date Range
                        </label>
                        <select
                            value={filters.dateRange}
                            onChange={(e) => setFilters({ ...filters, dateRange: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="today">Today</option>
                            <option value="week">This Week</option>
                            <option value="month">This Month</option>
                            <option value="quarter">This Quarter</option>
                            <option value="year">This Year</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Status
                        </label>
                        <select
                            value={filters.status}
                            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Status</option>
                            <option value="RUNNING">Running</option>
                            <option value="PAUSED">Paused</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="APPROVED">Approved</option>
                            <option value="REJECTED">Rejected</option>
                        </select>
                    </div>

                    <div className="flex items-end">
                        <button
                            onClick={() => setFilters({ project: 'all', employee: 'all', dateRange: 'today', status: 'all' })}
                            className="w-full px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 flex items-center justify-center"
                        >
                            <Filter className="h-4 w-4 mr-2" />
                            Clear Filters
                        </button>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex items-center">
                        <Clock className="h-5 w-5 text-blue-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Total Hours Today</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">
                        {calculateTotalHours(timeEntries.filter(e =>
                            new Date(e.date).toDateString() === new Date().toDateString()
                        )).toFixed(1)}h
                    </p>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex items-center">
                        <Calendar className="h-5 w-5 text-green-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">This Week</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">
                        {calculateTotalHours(timeEntries.filter(e => {
                            const entryDate = new Date(e.date);
                            const now = new Date();
                            const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
                            return entryDate >= startOfWeek;
                        })).toFixed(1)}h
                    </p>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex items-center">
                        <Users className="h-5 w-5 text-purple-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Active Timers</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">
                        {timeEntries.filter(e => e.status === 'RUNNING').length}
                    </p>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex items-center">
                        <TrendingUp className="h-5 w-5 text-orange-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Productivity</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">78%</p>
                </div>
            </div>

            {/* Time Entries Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <DataTable
                    columns={[
                        { field: 'employeeName', header: 'Employee', sortable: true },
                        { field: 'projectName', header: 'Project', sortable: true },
                        { field: 'task', header: 'Task', sortable: true },
                        {
                            field: 'date', header: 'Date', sortable: true,
                            render: (value) => new Date(value).toLocaleDateString()
                        },
                        {
                            field: 'duration', header: 'Duration', sortable: true,
                            render: (value) => formatDuration(value)
                        },
                        {
                            field: 'status', header: 'Status', sortable: true,
                            render: (value) => (
                                <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${value === 'RUNNING' ? 'bg-green-100 text-green-800' :
                                        value === 'COMPLETED' ? 'bg-blue-100 text-blue-800' :
                                            value === 'APPROVED' ? 'bg-purple-100 text-purple-800' :
                                                'bg-gray-100 text-gray-800'
                                    }`}>
                                    {value}
                                </span>
                            )
                        },
                    ]}
                    data={filteredEntries}
                    actions={(entry) => (
                        <div className="flex space-x-2">
                            {entry.status === 'RUNNING' ? (
                                <button className="text-red-600 hover:text-red-900" title="Stop Timer">
                                    <Pause className="h-4 w-4" />
                                </button>
                            ) : (
                                <button className="text-green-600 hover:text-green-900" title="Start Timer">
                                    <Play className="h-4 w-4" />
                                </button>
                            )}
                            <button className="text-blue-600 hover:text-blue-900" title="Edit">
                                <Edit className="h-4 w-4" />
                            </button>
                            <button className="text-gray-600 hover:text-gray-900" title="Delete">
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                    )}
                    emptyMessage="No time entries found. Start tracking time to see entries here."
                />
            </div>

            {/* Weekly Summary */}
            <div className="mt-6 bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Weekly Summary</h2>
                <div className="grid grid-cols-7 gap-2">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => {
                        const hours = Math.random() * 8 + 4; // Random hours between 4-12
                        return (
                            <div key={day} className="text-center">
                                <div className="text-sm text-gray-600 mb-2">{day}</div>
                                <div className="h-32 bg-gray-100 rounded-lg relative">
                                    <div
                                        className="absolute bottom-0 left-0 right-0 bg-blue-500 rounded-lg"
                                        style={{ height: `${(hours / 12) * 100}%` }}
                                    ></div>
                                </div>
                                <div className="text-sm font-medium mt-2">{hours.toFixed(1)}h</div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default TimeTrackingPage;