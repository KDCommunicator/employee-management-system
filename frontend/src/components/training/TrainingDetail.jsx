import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { trainingAPI } from '../../api/training';
import LoadingSpinner from '../common/LoadingSpinner';

const TrainingDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [training, setTraining] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        fetchTraining();
    }, [id]);

    const fetchTraining = async () => {
        try {
            setLoading(true);
            const data = await trainingAPI.getById(id);
            setTraining(data);
        } catch (error) {
            console.error('Error fetching training:', error);
        } finally {
            setLoading(false);
        }
    };

    // ... (rest of TrainingDetail component from previous code, adapted) ...

    if (loading) {
        return <LoadingSpinner />;
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-6">
            {/* Training detail implementation */}
            {/* ... (rest of the component from previous TrainingDetail) ... */}
        </div>
    );
};

export default TrainingDetail;