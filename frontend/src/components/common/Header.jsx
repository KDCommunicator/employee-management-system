import {
    Bell,
    Building,
    ChevronDown,
    HelpCircle,
    LogOut,
    Menu,
    Moon,
    Search,
    Settings,
    Sun,
    User
} from 'lucide-react';
import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../hooks/useAuth';
import './Header.css';

const Header = ({ onToggleSidebar, sidebarCollapsed }) => { // ADD sidebarCollapsed prop
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();

    // Use prop or context for sidebar toggle
    const { toggleSidebar: themeToggleSidebar } = useTheme();
    const handleToggleSidebar = onToggleSidebar || themeToggleSidebar;

    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const userMenuRef = useRef(null);
    const notificationsRef = useRef(null);

    // Click outside handlers
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
                setShowUserMenu(false);
            }
            if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
                setShowNotifications(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    // Mock notifications - replace with API call
    const notifications = [
        { id: 1, title: 'New Task Assigned', message: 'You have been assigned a new project task', time: '5 min ago', read: false },
        { id: 2, title: 'Payroll Processed', message: 'March payroll has been processed successfully', time: '1 hour ago', read: false },
        { id: 3, title: 'Training Reminder', message: 'Complete mandatory compliance training by Friday', time: '2 hours ago', read: true },
        { id: 4, title: 'Performance Review', message: 'Your quarterly performance review is scheduled', time: '1 day ago', read: true },
    ];

    const unreadNotifications = notifications.filter(n => !n.read).length;

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            console.log('Searching for:', searchQuery);
        }
    };

    const handleNotificationClick = (notificationId) => {
        console.log('Notification clicked:', notificationId);
        setShowNotifications(false);
    };

    const markAllAsRead = () => {
        console.log('Mark all as read');
    };

    return (
        <header
            className="header-container"
            style={{
                left: sidebarCollapsed ? '70px' : '280px',
                width: sidebarCollapsed ? 'calc(100% - 70px)' : 'calc(100% - 280px)',
                transition: 'left 0.3s ease, width 0.3s ease'
            }}
        >
            <div className="header-content">
                <div className="header-left">
                    <button
                        onClick={handleToggleSidebar}
                        className="sidebar-toggle-btn"
                        aria-label="Toggle sidebar"
                    >
                        <Menu className="h-5 w-5" />
                    </button>

                    <Link to="/dashboard" className="logo-link">
                        <div className="logo-icon">
                            <Building className="h-5 w-5" />
                        </div>
                        <div className="logo-text">
                            <h1 className="logo-title">EmployeeHub</h1>
                            <p className="logo-subtitle">Management System</p>
                        </div>
                    </Link>
                </div>

                {/* Search Section */}
                <div className="header-center">
                    <form onSubmit={handleSearch} className="search-form">
                        <div className="search-input-wrapper">
                            <Search className="search-icon" />
                            <input
                                type="text"
                                placeholder="Search employees, tasks, reports..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="search-input"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    className="search-clear-btn"
                                    aria-label="Clear search"
                                >
                                    ×
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* Right Actions */}
                <div className="header-right">
                    {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="action-btn"
                        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                    >
                        {theme === 'dark' ? (
                            <Sun className="h-5 w-5" />
                        ) : (
                            <Moon className="h-5 w-5" />
                        )}
                    </button>

                    {/* Help */}
                    <Link to="/help">
                        <button className="action-btn" aria-label="Help">
                            <HelpCircle className="h-5 w-5" />
                        </button>
                    </Link>

                    {/* Notifications */}
                    <div className="relative" ref={notificationsRef}>
                        <button
                            onClick={() => setShowNotifications(!showNotifications)}
                            className="action-btn relative"
                            aria-label="Notifications"
                        >
                            <Bell className="h-5 w-5" />
                            {unreadNotifications > 0 && (
                                <span className="notification-badge"></span>
                            )}
                        </button>

                        {showNotifications && (
                            <div className="dropdown-menu notifications-dropdown">
                                <div className="dropdown-header">
                                    <h3 className="dropdown-title">Notifications</h3>
                                    {unreadNotifications > 0 && (
                                        <button
                                            onClick={markAllAsRead}
                                            className="mark-all-read-btn"
                                        >
                                            Mark all as read
                                        </button>
                                    )}
                                </div>

                                <div className="dropdown-content">
                                    {notifications.length > 0 ? (
                                        notifications.map((notification) => (
                                            <div
                                                key={notification.id}
                                                className={`notification-item ${!notification.read ? 'unread' : ''}`}
                                                onClick={() => handleNotificationClick(notification.id)}
                                            >
                                                <div className="notification-indicator">
                                                    {!notification.read && (
                                                        <div className="unread-indicator"></div>
                                                    )}
                                                </div>
                                                <div className="notification-details">
                                                    <h4 className="notification-title">{notification.title}</h4>
                                                    <p className="notification-message">{notification.message}</p>
                                                    <p className="notification-time">{notification.time}</p>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="empty-notifications">
                                            <p className="text-gray-500">No notifications</p>
                                        </div>
                                    )}
                                </div>

                                <div className="dropdown-footer">
                                    <Link
                                        to="/notifications"
                                        className="view-all-link"
                                        onClick={() => setShowNotifications(false)}
                                    >
                                        View all notifications
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* User Menu */}
                    <div className="relative" ref={userMenuRef}>
                        <button
                            onClick={() => setShowUserMenu(!showUserMenu)}
                            className="user-menu-btn"
                            aria-label="User menu"
                        >
                            <div className="user-avatar">
                                {user?.avatar ? (
                                    <img src={user.avatar} alt={user.firstName} className="avatar-image" />
                                ) : (
                                    <User className="avatar-icon" />
                                )}
                            </div>
                            <div className="user-info hidden md:block">
                                <p className="user-name">
                                    {user?.firstName || 'User'} {user?.lastName || ''}
                                </p>
                                <p className="user-role">{user?.position || 'Employee'}</p>
                            </div>
                            <ChevronDown className="chevron-icon" />
                        </button>

                        {showUserMenu && (
                            <div className="dropdown-menu user-dropdown">
                                <div className="dropdown-header user-profile-header">
                                    <div className="user-profile-avatar">
                                        {user?.avatar ? (
                                            <img src={user.avatar} alt={user.firstName} className="profile-avatar-image" />
                                        ) : (
                                            <User className="profile-avatar-icon" />
                                        )}
                                    </div>
                                    <div className="user-profile-details">
                                        <h4 className="profile-name">
                                            {user?.firstName} {user?.lastName}
                                        </h4>
                                        <p className="profile-email">{user?.email}</p>
                                        <p className="profile-department">
                                            {user?.department} • {user?.position}
                                        </p>
                                    </div>
                                </div>

                                <div className="dropdown-content">
                                    <Link
                                        to="/profile"
                                        className="dropdown-item"
                                        onClick={() => setShowUserMenu(false)}
                                    >
                                        <User className="dropdown-item-icon" />
                                        <span>My Profile</span>
                                    </Link>
                                    <Link
                                        to="/settings"
                                        className="dropdown-item"
                                        onClick={() => setShowUserMenu(false)}
                                    >
                                        <Settings className="dropdown-item-icon" />
                                        <span>Settings</span>
                                    </Link>
                                </div>

                                <div className="dropdown-footer">
                                    <button
                                        onClick={handleLogout}
                                        className="logout-btn"
                                    >
                                        <LogOut className="logout-icon" />
                                        <span>Sign Out</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Quick Stats Bar */}
            <div className="stats-bar">
                <div className="stats-content">
                    <div className="stats-items">
                        <span className="stat-item">
                            <span className="stat-value">145</span> Total Employees
                        </span>
                        <span className="stat-item">
                            <span className="stat-value">92%</span> Attendance Today
                        </span>
                        <span className="stat-item">
                            <span className="stat-value">24</span> Pending Tasks
                        </span>
                    </div>
                    <div className="current-date">
                        {new Date().toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                        })}
                    </div>
                </div>
            </div>
        </header>
    );
};

Header.propTypes = {
    onToggleSidebar: PropTypes.func,
    sidebarCollapsed: PropTypes.bool // ADD this prop type
};

export default Header;