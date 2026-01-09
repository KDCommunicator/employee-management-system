import {
    BarChart3,
    BookOpen,
    Calendar,
    CheckSquare,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    Clock,
    CreditCard,
    Home,
    LayoutDashboard,
    ChevronRight as RightIcon,
    Settings,
    Target,
    Users
} from 'lucide-react';
import PropTypes from 'prop-types';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../hooks/useAuth';
import './Sidebar.css'; // Optional for custom styles

const Sidebar = ({ onToggle }) => {
    const { user } = useAuth();
    const { sidebarCollapsed, theme, toggleSidebar } = useTheme();
    const [expandedMenu, setExpandedMenu] = useState(null);

    // Use prop or context for toggle
    const handleToggle = onToggle || toggleSidebar;

    const navItems = [
        {
            title: 'Dashboard',
            path: '/dashboard',
            icon: <LayoutDashboard className="sidebar-icon" />,
            exact: true
        },
        {
            title: 'Employees',
            path: '/employees',
            icon: <Users className="sidebar-icon" />,
            submenu: [
                { title: 'All Employees', path: '/employees' },
                { title: 'Add Employee', path: '/employees/new' },
                { title: 'Departments', path: '/employees/departments' },
                { title: 'Positions', path: '/employees/positions' },
            ]
        },
        {
            title: 'Attendance',
            path: '/attendance',
            icon: <Calendar className="sidebar-icon" />,
            submenu: [
                { title: 'Attendance Dashboard', path: '/attendance' },
                { title: 'Check In/Out', path: '/attendance/check-in-out' },
                { title: 'Attendance Reports', path: '/attendance/reports' },
                { title: 'Leave Management', path: '/attendance/leave' },
            ]
        },
        {
            title: 'Payroll',
            path: '/payroll',
            icon: <CreditCard className="sidebar-icon" />,
            submenu: [
                { title: 'Payroll Processing', path: '/payroll' },
                { title: 'Generate Payslips', path: '/payroll/generate' },
                { title: 'Salary Structure', path: '/payroll/salary-structure' },
                { title: 'Tax Management', path: '/payroll/tax' },
            ]
        },
        {
            title: 'Tasks',
            path: '/tasks',
            icon: <CheckSquare className="sidebar-icon" />,
            submenu: [
                { title: 'Task Board', path: '/tasks' },
                { title: 'My Tasks', path: '/tasks/my-tasks' },
                { title: 'Project Management', path: '/tasks/projects' },
            ]
        },
        {
            title: 'Performance',
            path: '/performance',
            icon: <Target className="sidebar-icon" />,
            submenu: [
                { title: 'Performance Reviews', path: '/performance' },
                { title: 'Goals & OKRs', path: '/performance/goals' },
                { title: '360 Feedback', path: '/performance/feedback' },
            ]
        },
        {
            title: 'Training',
            path: '/training',
            icon: <BookOpen className="sidebar-icon" />,
            submenu: [
                { title: 'Training Programs', path: '/training' },
                { title: 'My Training', path: '/training/my-training' },
                { title: 'Certifications', path: '/training/certifications' },
            ]
        },
        {
            title: 'Surveys',
            path: '/surveys',
            icon: <ClipboardList className="sidebar-icon" />,
        },
        {
            title: 'Analytics',
            path: '/analytics',
            icon: <BarChart3 className="sidebar-icon" />,
            submenu: [
                { title: 'Dashboard Analytics', path: '/analytics' },
                { title: 'Reports', path: '/analytics/reports' },
                { title: 'Export Data', path: '/analytics/export' },
            ]
        },
        {
            title: 'Time Tracking',
            path: '/time-tracking',
            icon: <Clock className="sidebar-icon" />,
            roles: ['MANAGER', 'HR', 'ADMIN']
        },
        {
            title: 'Settings',
            path: '/settings',
            icon: <Settings className="sidebar-icon" />,
            submenu: [
                { title: 'General Settings', path: '/settings' },
                { title: 'User Management', path: '/settings/users' },
                { title: 'System Configuration', path: '/settings/system' },
                { title: 'Notifications', path: '/settings/notifications' },
            ]
        },
    ];

    const toggleSubmenu = (index) => {
        setExpandedMenu(expandedMenu === index ? null : index);
    };

    // Filter menu items based on user role (singular role from AuthContext)
    const filteredNavItems = navItems.filter(item => {
        if (!item.roles) return true;
        const userRole = user?.role; // Singular from AuthContext
        return item.roles.includes(userRole);
    });

    return (
        <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : 'expanded'} ${theme === 'dark' ? 'dark' : 'light'}`}>
            {/* Toggle Button */}
            <div className="sidebar-header">
                {!sidebarCollapsed && (
                    <div className="logo-container">
                        <div className="logo-icon">
                            <Home className="logo-icon-svg" />
                        </div>
                        <div className="logo-text">
                            <h1 className="logo-title">EmployeeHub</h1>
                            <p className="logo-subtitle">Management System</p>
                        </div>
                    </div>
                )}

                <button
                    onClick={handleToggle}
                    className="sidebar-toggle-btn"
                    aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                    {sidebarCollapsed ? (
                        <RightIcon className="toggle-icon" />
                    ) : (
                        <ChevronLeft className="toggle-icon" />
                    )}
                </button>
            </div>

            {/* Navigation Items */}
            <nav className="sidebar-nav">
                <ul className="nav-list">
                    {filteredNavItems.map((item, index) => {
                        const hasSubmenu = item.submenu && item.submenu.length > 0;
                        const isExpanded = expandedMenu === index;

                        return (
                            <li key={item.path} className="nav-item">
                                {hasSubmenu ? (
                                    <>
                                        <button
                                            onClick={() => toggleSubmenu(index)}
                                            className={`nav-link ${isExpanded ? 'active' : ''}`}
                                            aria-expanded={isExpanded}
                                            aria-controls={`submenu-${index}`}
                                        >
                                            <span className="nav-icon">{item.icon}</span>
                                            {!sidebarCollapsed && (
                                                <span className="nav-title">{item.title}</span>
                                            )}
                                            {!sidebarCollapsed && hasSubmenu && (
                                                <ChevronRight className={`chevron-icon ${isExpanded ? 'expanded' : ''}`} />
                                            )}
                                        </button>

                                        {/* Submenu */}
                                        {!sidebarCollapsed && isExpanded && (
                                            <ul id={`submenu-${index}`} className="submenu">
                                                {item.submenu.map((subItem) => (
                                                    <li key={subItem.path} className="submenu-item">
                                                        <NavLink
                                                            to={subItem.path}
                                                            className={({ isActive }) => `
                                                                submenu-link ${isActive ? 'active' : ''}
                                                            `}
                                                            end
                                                        >
                                                            <span className="submenu-title">{subItem.title}</span>
                                                        </NavLink>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </>
                                ) : (
                                    <NavLink
                                        to={item.path}
                                        end={item.exact}
                                        className={({ isActive }) => `
                                            nav-link ${isActive ? 'active' : ''}
                                        `}
                                    >
                                        <span className="nav-icon">{item.icon}</span>
                                        {!sidebarCollapsed && (
                                            <span className="nav-title">{item.title}</span>
                                        )}
                                    </NavLink>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {/* Bottom Section */}
            <div className="sidebar-bottom">
                {!sidebarCollapsed ? (
                    <>
                        {/* Quick Actions */}
                        <div className="quick-actions">
                            <h3 className="quick-actions-title">Quick Actions</h3>
                            <div className="quick-actions-grid">
                                <NavLink
                                    to="/attendance/check-in-out"
                                    className={({ isActive }) => `
                                        quick-action-btn ${isActive ? 'active' : ''}
                                    `}
                                >
                                    <Calendar className="quick-action-icon" />
                                    <span>Check In</span>
                                </NavLink>
                                <NavLink
                                    to="/tasks/my-tasks"
                                    className={({ isActive }) => `
                                        quick-action-btn ${isActive ? 'active' : ''}
                                    `}
                                >
                                    <CheckSquare className="quick-action-icon" />
                                    <span>My Tasks</span>
                                </NavLink>
                            </div>
                        </div>

                        {/* User Info */}
                        <div className="user-info">
                            <div className="user-avatar">
                                {user?.avatar ? (
                                    <img src={user.avatar} alt={user.firstName} className="avatar-image" />
                                ) : (
                                    <Users className="avatar-icon" />
                                )}
                            </div>
                            <div className="user-details">
                                <p className="user-name">
                                    {user?.firstName} {user?.lastName}
                                </p>
                                <p className="user-position">{user?.position}</p>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="quick-actions-collapsed">
                        <NavLink
                            to="/attendance/check-in-out"
                            className={({ isActive }) => `
                                collapsed-action-btn ${isActive ? 'active' : ''}
                            `}
                            title="Check In"
                        >
                            <Calendar className="collapsed-action-icon" />
                        </NavLink>
                        <NavLink
                            to="/tasks/my-tasks"
                            className={({ isActive }) => `
                                collapsed-action-btn ${isActive ? 'active' : ''}
                            `}
                            title="My Tasks"
                        >
                            <CheckSquare className="collapsed-action-icon" />
                        </NavLink>
                    </div>
                )}
            </div>
        </aside>
    );
};

Sidebar.propTypes = {
    onToggle: PropTypes.func
};

export default Sidebar;