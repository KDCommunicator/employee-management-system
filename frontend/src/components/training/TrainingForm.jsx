import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { trainingAPI } from '../../api/training';
import useForm from '../../hooks/useForm';
import LoadingSpinner from '../common/LoadingSpinner';

const TrainingForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = !!id;

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        trainingType: 'TECHNICAL',
        provider: '',
        cost: '',
        location: '',
        startDate: '',
        endDate: '',
        durationHours: '',
        maxParticipants: '',
        prerequisites: '',
        objectives: '',
        materials: '',
        status: 'UPCOMING',
        instructorName: '',
        instructorContact: '',
        feedbackRating: '',
        feedbackComments: ''
    });

    const [participants, setParticipants] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [selectedParticipants, setSelectedParticipants] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [materialFiles, setMaterialFiles] = useState([]);

    const { handleChange: handleFormChange, validateForm } = useForm();

    useEffect(() => {
        fetchEmployees();
        if (isEditMode) {
            fetchTraining();
        }
    }, [id]);

    const fetchEmployees = async () => {
        try {
            const data = await employeesAPI.getAll();
            setEmployees(data.filter(emp => emp.status === 'ACTIVE'));
        } catch (error) {
            console.error('Error fetching employees:', error);
        }
    };

    const fetchTraining = async () => {
        try {
            setLoading(true);
            const training = await trainingAPI.getById(id);
            setFormData(training);
            setParticipants(training.participants || []);
            setSelectedParticipants(training.participants?.map(p => p.employeeId) || []);
        } catch (error) {
            console.error('Error fetching training:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleParticipantToggle = (employeeId) => {
        setSelectedParticipants(prev => {
            if (prev.includes(employeeId)) {
                return prev.filter(id => id !== employeeId);
            } else {
                if (prev.length >= parseInt(formData.maxParticipants || 0)) {
                    alert(`Maximum participants reached (${formData.maxParticipants})`);
                    return prev;
                }
                return [...prev, employeeId];
            }
        });
    };

    const handleFileUpload = (e) => {
        const files = Array.from(e.target.files);
        setMaterialFiles(prev => [...prev, ...files]);

        const fileNames = files.map(f => f.name).join(', ');
        setFormData(prev => ({
            ...prev,
            materials: prev.materials ? `${prev.materials}, ${fileNames}` : fileNames
        }));
    };

    const removeFile = (index) => {
        const newFiles = [...materialFiles];
        const removedFile = newFiles.splice(index, 1)[0];
        setMaterialFiles(newFiles);

        const fileNames = newFiles.map(f => f.name).join(', ');
        setFormData(prev => ({
            ...prev,
            materials: fileNames
        }));
    };

    const validateTrainingForm = () => {
        const newErrors = {};

        if (!formData.title.trim()) newErrors.title = 'Title is required';
        if (!formData.trainingType) newErrors.trainingType = 'Training type is required';
        if (!formData.startDate) newErrors.startDate = 'Start date is required';
        if (!formData.endDate) newErrors.endDate = 'End date is required';
        if (!formData.durationHours) newErrors.durationHours = 'Duration is required';
        if (!formData.maxParticipants) newErrors.maxParticipants = 'Maximum participants is required';

        if (formData.startDate && formData.endDate) {
            const start = new Date(formData.startDate);
            const end = new Date(formData.endDate);
            if (end < start) {
                newErrors.endDate = 'End date must be after start date';
            }
        }

        return newErrors;
    };

    const calculateDuration = () => {
        if (formData.startDate && formData.endDate) {
            const start = new Date(formData.startDate);
            const end = new Date(formData.endDate);
            const diffTime = Math.abs(end - start);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays + 1;
        }
        return 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationErrors = validateTrainingForm();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        try {
            setLoading(true);

            const selectedEmployeeDetails = employees.filter(emp =>
                selectedParticipants.includes(emp.employeeId)
            ).map(emp => ({
                employeeId: emp.employeeId,
                name: `${emp.firstName} ${emp.lastName}`,
                department: emp.department,
                status: 'REGISTERED'
            }));

            const submissionData = {
                ...formData,
                cost: parseFloat(formData.cost) || 0,
                durationHours: parseInt(formData.durationHours),
                maxParticipants: parseInt(formData.maxParticipants),
                currentParticipants: selectedEmployeeDetails.length,
                participants: selectedEmployeeDetails,
                durationDays: calculateDuration()
            };

            if (isEditMode) {
                await trainingAPI.update(id, submissionData);
            } else {
                await trainingAPI.create(submissionData);
            }

            navigate('/training');
        } catch (error) {
            console.error('Error saving training:', error);
            alert('Error saving training. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (loading && isEditMode) {
        return <LoadingSpinner />;
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-6">
            {/* Form implementation similar to previous TrainingForm but adapted to your structure */}
            {/* ... (rest of the form from previous TrainingForm) ... */}
        </div>
    );
};

export default TrainingForm;