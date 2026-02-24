import { CustomerProvider, useCustomer } from './context/CustomerContext';
import { useEffect, useState } from 'react';
import { useParams, Outlet } from 'react-router-dom';
import { getPublicRestaurant, getTable } from './services/customerService';
import { FaUtensils } from 'react-icons/fa';

function LayoutContent() {
    const { restaurantId, tableId } = useParams();
    const { setRestaurant, setTableId, setLoading, restaurant, setTableName, tableName } = useCustomer();
    const [error, setError] = useState(null);

    useEffect(() => {
        if (restaurantId) {
            getPublicRestaurant(restaurantId)
                .then(data => {
                    setRestaurant(data);
                    // Set theme colors if any
                    if (data.primaryColor) {
                        document.documentElement.style.setProperty('--color-brand-500', data.primaryColor);
                    }
                })
                .catch(err => {
                    console.error("Failed to load restaurant", err);
                    setError("Failed to load restaurant. Please check the URL or try again.");
                })
                .finally(() => setLoading(false));
        }

        if (tableId) {
            setTableId(tableId);
            // Fetch table details to get name
            getTable(tableId).then(table => {
                if (table) setTableName(table.name);
            }).catch(err => console.error("Failed to load table", err));
        } else {
            // Reset table if not in URL (e.g. navigated to home)
            setTableId(null);
            setTableName('');
        }
    }, [restaurantId, tableId]);

    if (error) return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-red-500 p-4 text-center">{error}</div>;
    if (!restaurant) return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-400">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50 text-gray-800 font-sans pb-20 relative flex flex-col">
            {/* Header */}
            <div className="bg-white p-4 shadow-sm sticky top-0 z-20 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    {restaurant.logo ? (
                        <img src={restaurant.logo} alt="Logo" className="w-10 h-10 rounded-full object-cover border border-gray-100" />
                    ) : (
                        <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-600">
                            <FaUtensils />
                        </div>
                    )}
                    <div>
                        <h1 className="font-bold text-lg leading-tight">{restaurant.name}</h1>
                        {(tableName || tableId) && (
                            <span className="text-xs text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full font-medium">
                                {tableName || `Table ${tableId}`}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="w-full max-w-md mx-auto flex-1 pb-10">
                <Outlet />
            </div>

            {/* Footer Branding */}
            <div className="text-center py-6 text-xs text-gray-400">
                <p>Powered by <span className="font-bold text-brand-500">ViRa</span></p>
            </div>
        </div>
    );
}

export default function CustomerLayout() {
    return (
        <CustomerProvider>
            <LayoutContent />
        </CustomerProvider>
    );
}
