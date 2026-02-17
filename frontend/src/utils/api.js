// Centralized API utility functions
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ? `${import.meta.env.VITE_API_BASE_URL}/api` : 'http://localhost:5001/api';

/**
 * Calculate fare for a cab booking
 * @param {Object} bookingData - Booking details
 * @param {string} bookingData.pickupLocation - Pickup address
 * @param {string} bookingData.dropLocation - Drop address  
 * @param {number} bookingData.durationDays - Number of days
 * @param {boolean} bookingData.chauffeur - Whether chauffeur is required
 * @returns {Promise<Object>} Fare breakdown and total
 */
export const calculateFare = async (bookingData) => {
    try {
        const response = await fetch(`${API_BASE_URL}/calculate-fare`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(bookingData),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to calculate fare');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
};

/**
 * Format currency in Indian Rupees
 * @param {number} amount - Amount to format
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);
};

/**
 * Format distance with unit
 * @param {number} distance - Distance in km
 * @returns {string} Formatted distance string
 */
export const formatDistance = (distance) => {
    return `${distance.toFixed(1)} km`;
};

/**
 * Fetch all available branches
 * @returns {Promise<Array>} List of branches
 */
export const getBranches = async () => {
    try {
        const response = await fetch(`${API_BASE_URL.replace('/api', '')}/api/branches`);
        if (!response.ok) throw new Error('Failed to fetch branches');
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
};
