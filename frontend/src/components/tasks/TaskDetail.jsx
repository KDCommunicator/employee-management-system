import {
    AlertCircle,
    ArrowLeft,
    Calendar,
    CheckCircle,
    Clock,
    Edit,
    FileText,
    History,
    MessageSquare,
    Paperclip,
    Users
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { tasksAPI } from '../../api/tasks';

const TaskDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [task, setTask] = useState(null);
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [progress, setProgress] = useState(0);
    const [comment, setComment] = useState('');
    const [comments, setComments] = useState([]);

    useEffect(() => {
        fetchTaskData();
    }, [id]);

    const fetchTaskData = async () => {
        try {
            setLoading(true);
            const taskData = await tasksAPI.getById(id);
            setTask(taskData);
            setProgress(taskData.progressPercentage || 0);

            if (taskData.employeeId) {
                const empData = await employeesAPI.getById(taskData.employeeId);
                setEmployee(empData);
            }

            // Mock comments
            setComments([
                {
                    id: 1,
                    user: 'John Doe',
                    avatar: 'JD',
                    comment: 'I have started working on this task. Expect to complete by tomorrow.',
                    time: '2 hours ago',
                    type: 'update'
                },
                {
                    id: 2,
                    user: 'Sarah Smith',
                    avatar: 'SS',
                    comment: 'Please review the attached design files before proceeding.',
                    time: '1 day ago',
                    type: 'comment'
                },
                {
                    id: 3,
                    user: 'Mike Johnson',
                    avatar: 'MJ',
                    comment: 'Task status updated from Pending to In Progress',
                    time: '2 days ago',
                    type: 'status'
                }
            ]);
        } catch (error) {
            console.error('Error fetching task data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleProgressChange = async (newProgress) => {
        try {
            setProgress(newProgress);
            await tasksAPI.updateStatus(id, task.status, newProgress);
            setTask({ ...task, progressPercentage: newProgress });
        } catch (error) {
            console.error('Error updating progress:', error);
        }
    };

    const handleStatusChange = async (newStatus) => {
        try {
            await tasksAPI.updateStatus(id, newStatus, progress);
            setTask({ ...task, status: newStatus });
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    const handleCommentSubmit = (e) => {
        e.preventDefault();
        if (!comment.trim()) return;

        const newComment = {
            id: comments.length + 1,
            user: 'You',
            avatar: 'ME',
            comment: comment,
            time: 'Just now',
            type: 'comment'
        };

        setComments([newComment, ...comments]);
        setComment('');
    };

    const getStatusConfig = (status) => {
        const configs = {
            'PENDING': { color: 'bg-yellow-100 text-yellow-800', icon: <Clock className="h-4 w-4" />, label: 'Pending' },
            'IN_PROGRESS': { color: 'bg-blue-100 text-blue-800', icon: <AlertCircle className="h-4 w-4" />, label: 'In Progress' },
            'ON_HOLD': { color: 'bg-gray-100 text-gray-800', icon: <Clock className="h-4 w-4" />, label: 'On Hold' },
            'COMPLETED': { color: 'bg-green-100 text-green-800', icon: <CheckCircle className="h-4 w-4" />, label: 'Completed' },
            'CANCELLED': { color: 'bg-red-100 text-red-800', icon: <AlertCircle className="h-4 w-4" />, label: 'Cancelled' },
        };
        return configs[status] || configs.PENDING;
    };

    const getPriorityConfig = (priority) => {
        const configs = {
            'LOW': { color: 'bg-gray-100 text-gray-800', label: 'Low' },
            'MEDIUM': { color: 'bg-blue-100 text-blue-800', label: 'Medium' },
            'HIGH': { color: 'bg-orange-100 text-orange-800', label: 'High' },
            'CRITICAL': { color: 'bg-red-100 text-red-800', label: 'Critical' },
        };
        return configs[priority] || configs.MEDIUM;
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'Not set';
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const isOverdue = () => {
        if (!task.dueDate) return false;
        return new Date(task.dueDate) < new Date() && task.status !== 'COMPLETED';
    };

    const calculateTimeRemaining = () => {
        if (!task.dueDate) return null;
        const due = new Date(task.dueDate);
        const now = new Date();
        const diffTime = due - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return `Overdue by ${Math.abs(diffDays)} days`;
        if (diffDays === 0) return 'Due today';
        if (diffDays === 1) return 'Due tomorrow';
        return `Due in ${diffDays} days`;
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!task) {
        return (
            <div className="text-center py-12">
                <h3 className="text-lg font-medium text-gray-700 mb-2">Task not found</h3>
                <p className="text-gray-500 mb-6">The task you're looking for doesn't exist.</p>
                <Link
                    to="/tasks"
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                    Back to Tasks
                </Link>
            </div>
        );
    }

    const statusConfig = getStatusConfig(task.status);
    const priorityConfig = getPriorityConfig(task.priority);

    return (
        <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center">
                    <button
                        onClick={() => navigate('/tasks')}
                        className="p-2 mr-4 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Task Details</h1>
                        <p className="text-gray-600">View and manage task information</p>
                    </div>
                </div>
                <div className="flex space-x-3">
                    <Link
                        to={`/tasks/${id}/edit`}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center"
                    >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Task
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Task Info */}
                <div className="lg:col-span-2">
                    {/* Task Card */}
                    <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                        {/* Task Header */}
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-6">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800 mb-2">{task.title}</h2>
                                <div className="flex flex-wrap gap-2">
                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusConfig.color}`}>
                                        {statusConfig.icon}
                                        <span className="ml-1">{statusConfig.label}</span>
                                    </span>
                                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${priorityConfig.color}`}>
                                        {priorityConfig.label} Priority
                                    </span>
                                    {task.category && (
                                        <span className="inline-flex px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
                                            {task.category}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="mt-4 md:mt-0 text-right">
                                <div className="text-sm text-gray-500">Task ID</div>
                                <div className="font-mono font-semibold">{task.taskId || task.id}</div>
                            </div>
                        </div>

                        {/* Description */}
                        {task.description && (
                            <div className="mb-6">
                                <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                                    <FileText className="h-5 w-5 mr-2 text-blue-600" />
                                    Description
                                </h3>
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <p className="text-gray-700 whitespace-pre-line">{task.description}</p>
                                </div>
                            </div>
                        )}

                        {/* Progress */}
                        <div className="mb-6">
                            <div className="flex justify-between items-center mb-2">
                                <h3 className="text-lg font-semibold text-gray-800">Progress</h3>
                                <span className="text-lg font-bold text-blue-600">{progress}%</span>
                            </div>
                            <div className="relative pt-1">
                                <div className="flex mb-2 items-center justify-between">
                                    <div className="w-full bg-gray-200 rounded-full h-4">
                                        <div
                                            className="bg-blue-600 h-4 rounded-full transition-all duration-300"
                                            style={{ width: `${progress}%` }}
                                        ></div>
                                    </div>
                                </div>
                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>0%</span>
                                    <span>50%</span>
                                    <span>100%</span>
                                </div>
                            </div>
                            <div className="flex justify-center mt-4 space-x-2">
                                {[0, 25, 50, 75, 100].map(value => (
                                    <button
                                        key={value}
                                        onClick={() => handleProgressChange(value)}
                                        className={`px-3 py-1 rounded-lg text-sm ${progress === value
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            }`}
                                    >
                                        {value}%
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="bg-blue-50 rounded-lg p-4 mb-6">
                            <h3 className="font-semibold text-gray-800 mb-3">Quick Actions</h3>
                            <div className="flex flex-wrap gap-3">
                                <button
                                    onClick={() => handleStatusChange('IN_PROGRESS')}
                                    disabled={task.status === 'IN_PROGRESS'}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Start Task
                                </button>
                                <button
                                    onClick={() => handleStatusChange('COMPLETED')}
                                    disabled={task.status === 'COMPLETED'}
                                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Mark Complete
                                </button>
                                <button
                                    onClick={() => handleStatusChange('ON_HOLD')}
                                    disabled={task.status === 'ON_HOLD'}
                                    className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Put On Hold
                                </button>
                                <select
                                    value={task.status}
                                    onChange={(e) => handleStatusChange(e.target.value)}
                                    className="px-4 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="PENDING">Pending</option>
                                    <option value="IN_PROGRESS">In Progress</option>
                                    <option value="ON_HOLD">On Hold</option>
                                    <option value="COMPLETED">Completed</option>
                                    <option value="CANCELLED">Cancelled</option>
                                </select>
                            </div>
                        </div>

                        {/* Comments */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <MessageSquare className="h-5 w-5 mr-2 text-blue-600" />
                                Comments & Updates
                            </h3>

                            {/* Add Comment */}
                            <form onSubmit={handleCommentSubmit} className="mb-6">
                                <div className="flex space-x-3">
                                    <div className="flex-shrink-0">
                                        <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                                            <span className="font-semibold text-blue-600">ME</span>
                                        </div>
                                    </div>
                                    <div className="flex-1">
                                        <textarea
                                            value={comment}
                                            onChange={(e) => setComment(e.target.value)}
                                            placeholder="Add a comment or update..."
                                            rows="3"
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                        <div className="flex justify-between items-center mt-2">
                                            <button
                                                type="button"
                                                className="text-gray-500 hover:text-gray-700 flex items-center"
                                            >
                                                <Paperclip className="h-4 w-4 mr-1" />
                                                Attach file
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={!comment.trim()}
                                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Post Comment
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </form>

                            {/* Comments List */}
                            <div className="space-y-4">
                                {comments.map(comment => (
                                    <div key={comment.id} className="flex space-x-3">
                                        <div className="flex-shrink-0">
                                            <div className={`h-10 w-10 rounded-full flex items-center justify-center ${comment.type === 'status' ? 'bg-green-100' :
                                                    comment.type === 'update' ? 'bg-blue-100' : 'bg-gray-100'
                                                }`}>
                                                <span className={`font-semibold ${comment.type === 'status' ? 'text-green-600' :
                                                        comment.type === 'update' ? 'text-blue-600' : 'text-gray-600'
                                                    }`}>
                                                    {comment.avatar}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex-1">
                                            <div className="bg-gray-50 rounded-lg p-4">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div>
                                                        <span className="font-medium text-gray-900">{comment.user}</span>
                                                        {comment.type === 'status' && (
                                                            <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                                                                Status Update
                                                            </span>
                                                        )}
                                                        {comment.type === 'update' && (
                                                            <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                                                                Progress Update
                                                            </span>
                                                        )}
                                                    </div>
                                                    <span className="text-sm text-gray-500">{comment.time}</span>
                                                </div>
                                                <p className="text-gray-700">{comment.comment}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Sidebar */}
                <div className="space-y-6">
                    {/* Assignee */}
                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <Users className="h-5 w-5 mr-2 text-blue-600" />
                            Assignee
                        </h3>
                        {employee ? (
                            <div className="flex items-center">
                                <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                                    <span className="text-lg font-bold text-blue-600">
                                        {employee.firstName?.charAt(0)}{employee.lastName?.charAt(0)}
                                    </span>
                                </div>
                                <div className="ml-4">
                                    <h4 className="font-medium text-gray-900">
                                        {employee.firstName} {employee.lastName}
                                    </h4>
                                    <p className="text-sm text-gray-600">{employee.jobTitle}</p>
                                    <p className="text-sm text-gray-500">{employee.department}</p>
                                </div>
                            </div>
                        ) : (
                            <p className="text-gray-500">Not assigned</p>
                        )}
                    </div>

                    {/* Timeline */}
                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <Calendar className="h-5 w-5 mr-2 text-blue-600" />
                            Timeline
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <div className="text-sm text-gray-500">Start Date</div>
                                <div className="font-medium flex items-center">
                                    <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                                    {formatDate(task.startDate)}
                                </div>
                            </div>
                            <div>
                                <div className="text-sm text-gray-500">Due Date</div>
                                <div className={`font-medium flex items-center ${isOverdue() ? 'text-red-600' : 'text-gray-900'
                                    }`}>
                                    <Calendar className="h-4 w-4 mr-2" />
                                    {formatDate(task.dueDate)}
                                    {isOverdue() && (
                                        <span className="ml-2 px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                                            Overdue
                                        </span>
                                    )}
                                </div>
                                {task.dueDate && (
                                    <div className="text-sm text-gray-500 mt-1">
                                        {calculateTimeRemaining()}
                                    </div>
                                )}
                            </div>
                            {task.completionDate && (
                                <div>
                                    <div className="text-sm text-gray-500">Completed On</div>
                                    <div className="font-medium text-green-600 flex items-center">
                                        <CheckCircle className="h-4 w-4 mr-2" />
                                        {formatDate(task.completionDate)}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Task Details */}
                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <FileText className="h-5 w-5 mr-2 text-blue-600" />
                            Task Details
                        </h3>
                        <div className="space-y-3">
                            <div>
                                <div className="text-sm text-gray-500">Estimated Hours</div>
                                <div className="font-medium">{task.estimatedHours || 'Not set'} hours</div>
                            </div>
                            <div>
                                <div className="text-sm text-gray-500">Actual Hours</div>
                                <div className="font-medium">{task.actualHours || 'Not tracked'} hours</div>
                            </div>
                            <div>
                                <div className="text-sm text-gray-500">Created</div>
                                <div className="font-medium">{formatDate(task.createdAt)}</div>
                            </div>
                            <div>
                                <div className="text-sm text-gray-500">Last Updated</div>
                                <div className="font-medium">{formatDate(task.updatedAt)}</div>
                            </div>
                        </div>
                    </div>

                    {/* Project & Tags */}
                    {(task.projectName || task.tags) && (
                        <div className="bg-white rounded-xl shadow-sm p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Related</h3>

                            {task.projectName && (
                                <div className="mb-4">
                                    <div className="text-sm text-gray-500 mb-2">Project</div>
                                    <div className="flex items-center">
                                        <div className="h-8 w-8 bg-purple-100 rounded-lg flex items-center justify-center">
                                            <span className="text-sm font-bold text-purple-600">P</span>
                                        </div>
                                        <div className="ml-3">
                                            <div className="font-medium">{task.projectName}</div>
                                            {task.projectId && (
                                                <div className="text-sm text-gray-500">{task.projectId}</div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {task.tags && (
                                <div>
                                    <div className="text-sm text-gray-500 mb-2">Tags</div>
                                    <div className="flex flex-wrap gap-2">
                                        {task.tags.split(',').map((tag, idx) => (
                                            <span
                                                key={idx}
                                                className="inline-block px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full"
                                            >
                                                {tag.trim()}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Activity */}
                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <History className="h-5 w-5 mr-2 text-blue-600" />
                            Recent Activity
                        </h3>
                        <div className="space-y-3">
                            <div className="flex items-center text-sm">
                                <div className="h-2 w-2 bg-green-500 rounded-full mr-3"></div>
                                <span>Task created</span>
                                <span className="ml-auto text-gray-500">2 days ago</span>
                            </div>
                            <div className="flex items-center text-sm">
                                <div className="h-2 w-2 bg-blue-500 rounded-full mr-3"></div>
                                <span>Assigned to {employee?.firstName || 'employee'}</span>
                                <span className="ml-auto text-gray-500">1 day ago</span>
                            </div>
                            <div className="flex items-center text-sm">
                                <div className="h-2 w-2 bg-yellow-500 rounded-full mr-3"></div>
                                <span>Status changed to In Progress</span>
                                <span className="ml-auto text-gray-500">12 hours ago</span>
                            </div>
                            <div className="flex items-center text-sm">
                                <div className="h-2 w-2 bg-purple-500 rounded-full mr-3"></div>
                                <span>Progress updated to {progress}%</span>
                                <span className="ml-auto text-gray-500">2 hours ago</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TaskDetail;