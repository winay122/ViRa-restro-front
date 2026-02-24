import React, { useState, useEffect } from 'react';
import { getPublicTables } from '../services/customerService'; // Need to implement this service method
import Button from '../../../components/ui/button/Button';
import { FaChair, FaStore, FaChevronRight } from 'react-icons/fa';

export default function TableSelectionModal({ restaurantId, onSelectTable, onSkip }) {
    const [tables, setTables] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTables = async () => {
            try {
                const data = await getPublicTables(restaurantId);
                setTables(data);
            } catch (error) {
                console.error("Failed to load tables", error);
            } finally {
                setLoading(false);
            }
        };
        fetchTables();
    }, [restaurantId]);

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4 animate-fade-in">
            <div className="bg-white w-full max-w-sm rounded-[2rem] p-6 shadow-xl animate-slide-up">
                <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-brand-50 text-brand-500 rounded-full flex items-center justify-center mx-auto mb-3">
                        <FaStore size={24} />
                    </div>
                    <h2 className="text-xl font-bold text-gray-800">Welcome!</h2>
                    <p className="text-gray-500 text-sm">Select your table or order as takeaway</p>
                </div>

                <div className="space-y-2 mb-6 max-h-[40vh] overflow-y-auto">
                    {loading ? (
                        <div className="text-center text-gray-400 py-4">Loading tables...</div>
                    ) : tables.length === 0 ? (
                        <div className="text-center text-gray-400 py-4">No tables available</div>
                    ) : (
                        <div className="grid grid-cols-3 gap-2">
                            {tables.map(table => (
                                <button
                                    key={table.id}
                                    onClick={() => onSelectTable(table.id)}
                                    className="p-3 bg-gray-50 hover:bg-brand-50 border border-gray-100 hover:border-brand-200 rounded-xl flex flex-col items-center gap-1 transition-all active:scale-95"
                                >
                                    <FaChair className="text-gray-400" />
                                    <span className="font-bold text-gray-700 text-sm">{table.name}</span>
                                    {table.floor && <span className="text-[10px] text-gray-400">{table.floor}</span>}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="flex flex-col gap-3">
                    <Button onClick={onSkip} variant="outline" className="w-full py-4 rounded-xl border-dashed">
                        Skip / Takeaway / No Table
                    </Button>
                </div>
            </div>
        </div>
    );
}
