import { Calendar, CheckCircle, Clock, DollarSign, TrendingUp, Users } from 'lucide-react';

const Dashboard = () => {
    const stats = [
        {
            title: 'Total Employees',
            value: '142',
            change: '+12%',
            icon: <Users className="h-6 w-6 text-blue-600" />,
            color: 'bg-blue-50',
            textColor: 'text-blue-700'
        },
        {
            title: 'Today Attendance',
            value: '128',
            change: '+5%',
            icon: <Clock className="h-6 w-6 text-green-600" />,
            color: 'bg-green-50',
            textColor: 'text-green-700'
        },
        {
            title: 'Monthly Payroll',
            value: '$124,850',
            change: '+8%',
            icon: <DollarSign className="h-6 w-6 text-purple-600" />,
            color: 'bg-purple-50',
            textColor: 'text-purple-700'
        },
        {
            title: 'Completed Tasks',
            value: '89%',
            change: '+3%',
            icon: <CheckCircle className="h-6 w-6 text-orange-600" />,
            color: 'bg-orange-50',
            textColor: 'text-orange-700'
        }
    ];

    const recentActivities = [
        { id: 1, user: 'John Doe', action: 'checked in', time: '5 minutes ago', type: 'attendance' },
        { id: 2, user: 'Sarah Smith', action: 'completed task', time: '15 minutes ago', type: 'task' },
        { id: 3, user: 'Mike Johnson', action: 'submitted timesheet', time: '1 hour ago', type: 'timesheet' },
        { id: 4, user: 'Emma Wilson', action: 'requested leave', time: '2 hours ago', type: 'leave' },
        { id: 5, user: 'David Brown', action: 'updated profile', time: '3 hours ago', type: 'profile' },
    ];

    const upcomingEvents = [
        { id: 1, title: 'Team Meeting', date: 'Today, 3:00 PM', type: 'meeting' },
        { id: 2, title: 'Performance Review', date: 'Tomorrow, 10:00 AM', type: 'review' },
        { id: 3, title: 'Training Session', date: 'Apr 15, 2:00 PM', type: 'training' },
        { id: 4, title: 'Payroll Processing', date: 'Apr 20, 9:00 AM', type: 'payroll' },
    ];

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
                <p className="text-gray-600 mt-2">Welcome back! Here's what's happening today.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {stats.map((stat, index) => (
                    <div key={index} className={`${stat.color} rounded-2xl p-6 shadow-sm`}>
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                                <p className="text-2xl font-bold mt-2">{stat.value}</p>
                                <div className="flex items-center mt-2">
                                    <TrendingUp className="h-4 w-4 mr-1 text-green-500" />
                                    <span className="text-sm font-medium text-green-600">{stat.change} from last month</span>
                                </div>
                            </div>
                            <div className={`p-3 rounded-full ${stat.color.replace('bg-', 'bg-').replace('-50', '-100')}`}>
                                {stat.icon}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts and Tables Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Activities */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-semibold text-gray-800">Recent Activities</h2>
                        <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                            View All
                        </button>
                    </div>
                    <div className="space-y-4">
                        {recentActivities.map((activity) => (
                            <div key={activity.id} className="flex items-center p-4 hover:bg-gray-50 rounded-lg transition-colors duration-200">
                                <div className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${activity.type === 'attendance' ? 'bg-blue-100' :
                                        activity.type === 'task' ? 'bg-green-100' :
                                            activity.type === 'timesheet' ? 'bg-purple-100' :
                                                activity.type === 'leave' ? 'bg-yellow-100' : 'bg-gray-100'
                                    }`}>
                                    {activity.type === 'attendance' && <Clock className="h-5 w-5 text-blue-600" />}
                                    {activity.type === 'task' && <CheckCircle className="h-5 w-5 text-green-600" />}
                                    {activity.type === 'timesheet' && <DollarSign className="h-5 w-5 text-purple-600" />}
                                    {activity.type === 'leave' && <Calendar className="h-5 w-5 text-yellow-600" />}
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-900">
                                        <span className="font-semibold">{activity.user}</span> {activity.action}
                                    </p>
                                    <p className="text-sm text-gray-500">{activity.time}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Upcoming Events */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-semibold text-gray-800">Upcoming Events</h2>
                        <Calendar className="h-5 w-5 text-gray-400" />
                    </div>
                    <div className="space-y-4">
                        {upcomingEvents.map((event) => (
                            <div key={event.id} className="border-l-4 border-blue-500 pl-4 py-3">
                                <h3 className="font-medium text-gray-900">{event.title}</h3>
                                <p className="text-sm text-gray-500 mt-1">{event.date}</p>
                                <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full mt-2 ${event.type === 'meeting' ? 'bg-blue-100 text-blue-800' :
                                        event.type === 'review' ? 'bg-green-100 text-green-800' :
                                            event.type === 'training' ? 'bg-purple-100 text-purple-800' :
                                                'bg-yellow-100 text-yellow-800'
                                    }`}>
                                    {event.type.charAt(0).toUpperCase() + event.type.slice(1)}
                                </span>
                            </div>
                        ))}
                    </div>
                    <button className="w-full mt-6 py-3 border-2 border-gray-300 border-dashed rounded-lg text-gray-500 hover:text-gray-700 hover:border-gray-400 transition-colors duration-200">
                        + Add New Event
                    </button>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <button className="bg-white hover:bg-gray-50 rounded-xl p-4 shadow-sm transition-all duration-200 hover:shadow-md">
                        <div className="flex flex-col items-center">
                            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
                                <Users className="h-6 w-6 text-blue-600" />
                            </div>
                            <span className="text-sm font-medium text-gray-700">Add Employee</span>
                        </div>
                    </button>
                    <button className="bg-white hover:bg-gray-50 rounded-xl p-4 shadow-sm transition-all duration-200 hover:shadow-md">
                        <div className="flex flex-col items-center">
                            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center mb-3">
                                <Clock className="h-6 w-6 text-green-600" />
                            </div>
                            <span className="text-sm font-medium text-gray-700">Mark Attendance</span>
                        </div>
                    </button>
                    <button className="bg-white hover:bg-gray-50 rounded-xl p-4 shadow-sm transition-all duration-200 hover:shadow-md">
                        <div className="flex flex-col items-center">
                            <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
                                <DollarSign className="h-6 w-6 text-purple-600" />
                            </div>
                            <span className="text-sm font-medium text-gray-700">Process Payroll</span>
                        </div>
                    </button>
                    <button className="bg-white hover:bg-gray-50 rounded-xl p-4 shadow-sm transition-all duration-200 hover:shadow-md">
                        <div className="flex flex-col items-center">
                            <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center mb-3">
                                <CheckCircle className="h-6 w-6 text-orange-600" />
                            </div>
                            <span className="text-sm font-medium text-gray-700">Create Task</span>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;