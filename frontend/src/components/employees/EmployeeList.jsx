import { Grid, List } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import EmployeeCard from './EmployeeCard';

const EmployeeList = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('all');
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
    const [statsVisible, setStatsVisible] = useState(false);

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await employeesAPI.getAll();

            // Ensure data is an array
            let employeesArray = [];

            if (Array.isArray(data)) {
                employeesArray = data;
            } else if (data && Array.isArray(data.employees)) {
                employeesArray = data.employees;
            } else if (data && Array.isArray(data.content)) {
                employeesArray = data.content;
            } else if (data && typeof data === 'object') {
                // If it's a single employee object, wrap in array
                employeesArray = [data];
            }

            console.log('Employees loaded:', employeesArray.length);
            setEmployees(employeesArray);
        } catch (error) {
            console.error('Error fetching employees:', error);
            setError(error.message || 'Failed to load employees');
            setEmployees([]); // Set empty array on error
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this employee?')) {
            try {
                await employeesAPI.delete(id);
                setEmployees(employees.filter(emp => emp.id !== id));
            } catch (error) {
                console.error('Error deleting employee:', error);
                alert('Failed to delete employee: ' + error.message);
            }
        }
    };

    // Safe filtering - ensure employees is always treated as array
    const filteredEmployees = employees.filter(employee => {
        if (!employee) return false;

        // Safely access properties with defaults
        const firstName = employee.firstName || '';
        const lastName = employee.lastName || '';
        const email = employee.email || '';
        const employeeId = employee.employeeId || '';
        const department = employee.department || '';

        const matchesSearch =
            firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            employeeId.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesDepartment =
            selectedDepartment === 'all' ||
            department === selectedDepartment;

        return matchesSearch && matchesDepartment;
    });

    // Get unique departments safely
    const departments = ['All Departments', ...new Set(
        employees
            .map(emp => emp?.department)
            .filter(Boolean) // Remove null/undefined
    )];

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-12">
                <div className="text-red-500 mb-4">
                    <svg className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.998-.833-2.732 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-700 mb-2">Error Loading Employees</h3>
                <p className="text-gray-500 mb-4">{error}</p>
                <button
                    onClick={fetchEmployees}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Employees</h1>
                    <p className="text-gray-600">Manage your organization's employees</p>
                </div>
                <Link
                    to="/employees/new"
                    className="mt-4 md:mt-0 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center"
                >
                    <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add Employee
                </Link>
            </div>

            {/* Filters & Controls */}
            <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Search & Filters */}
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Search */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Search Employees
                            </label>
                            <input
                                type="text"
                                placeholder="Search by name, email, or ID..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        {/* Department Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Department
                            </label>
                            <select
                                value={selectedDepartment}
                                onChange={(e) => setSelectedDepartment(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                {departments.map(dept => (
                                    <option key={dept} value={dept === 'All Departments' ? 'all' : dept}>
                                        {dept}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Status Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Status
                            </label>
                            <select
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                defaultValue="all"
                            >
                                <option value="all">All Status</option>
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                                <option value="ON_LEAVE">On Leave</option>
                                <option value="TERMINATED">Terminated</option>
                            </select>
                        </div>
                    </div>

                    {/* View Controls */}
                    <div className="flex items-center space-x-3">
                        {/* View Toggle */}
                        <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-2 ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                            >
                                <Grid className="h-5 w-5" />
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p-2 ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                            >
                                <List className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Stats Toggle */}
                        <button
                            onClick={() => setStatsVisible(!statsVisible)}
                            className={`p-2 rounded-lg ${statsVisible ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-700'}`}
                        >
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                        </button>

                        {/* Action Buttons */}
                        <div className="flex space-x-2">
                            <button
                                onClick={fetchEmployees}
                                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200"
                            >
                                Refresh
                            </button>
                            <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200">
                                Export
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Results Count */}
            <div className="mb-6 flex items-center justify-between">
                <p className="text-gray-600">
                    Showing <span className="font-semibold">{filteredEmployees.length}</span> of{' '}
                    <span className="font-semibold">{employees.length}</span> employees
                </p>
                <div className="text-sm text-gray-500">
                    {selectedDepartment !== 'all' && `Filtered by: ${selectedDepartment}`}
                </div>
            </div>

            {/* Employees Display */}
            {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredEmployees.map((employee) => (
                        <EmployeeCard
                            key={employee.id || employee.employeeId}
                            employee={employee}
                            showActions={true}
                            variant="grid"
                            onDelete={handleDelete}
                            showStats={statsVisible}
                        />
                    ))}
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredEmployees.map((employee) => (
                        <EmployeeCard
                            key={employee.id || employee.employeeId}
                            employee={employee}
                            showActions={true}
                            variant="list"
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            )}

            {/* Empty State */}
            {filteredEmployees.length === 0 && employees.length === 0 && (
                <div className="text-center py-12">
                    <div className="text-gray-400 mb-4">
                        <svg className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5 6a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-700 mb-2">No employees found</h3>
                    <p className="text-gray-500 mb-6">Your employee list is empty. Add your first employee to get started.</p>
                    <Link
                        to="/employees/new"
                        className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                    >
                        Add New Employee
                    </Link>
                </div>
            )}

            {filteredEmployees.length === 0 && employees.length > 0 && (
                <div className="text-center py-12">
                    <div className="text-gray-400 mb-4">
                        <svg className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-700 mb-2">No matching employees</h3>
                    <p className="text-gray-500 mb-6">Try adjusting your search filters.</p>
                    <button
                        onClick={() => {
                            setSearchTerm('');
                            setSelectedDepartment('all');
                        }}
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                    >
                        Clear Filters
                    </button>
                </div>
            )}

            {/* Pagination (Optional) */}
            {filteredEmployees.length > 0 && (
                <div className="mt-8 flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                        Page 1 of 1
                    </div>
                    <div className="flex space-x-2">
                        <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                            Previous
                        </button>
                        <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EmployeeList;