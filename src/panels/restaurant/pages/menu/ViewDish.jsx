import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PageHeader from "../../components/shared/PageHeader";
import Button from "../../../../components/ui/button/Button";
import { FaArrowLeft, FaEdit, FaLeaf, FaDrumstickBite, FaStar, FaFire, FaClock, FaUtensils, FaDollarSign } from "react-icons/fa";
import { getMenuItem } from "../../services/menuService";
import Swal from "sweetalert2";

export default function ViewDish() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchItem();
    }, [id]);

    const fetchItem = async () => {
        setLoading(true);
        try {
            const data = await getMenuItem(id);
            if (data) {
                setItem(data);
            } else {
                Swal.fire("Error", "Dish not found", "error");
                navigate("/restaurant/menu/items");
            }
        } catch (error) {
            console.error("Failed to fetch dish", error);
        } finally {
            setLoading(false);
        }
    };

    const getImageUrl = (path) => {
        if (!path) return null;
        if (path.startsWith("http")) return path;
        const cleanPath = path.replace("public\\", "").replace("public/", "");
        const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || "";
        const normalizedPath = cleanPath.startsWith("/") ? cleanPath : `/${cleanPath}`;
        return `${baseUrl}${normalizedPath}`;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
            </div>
        );
    }

    if (!item) return null;

    return (
        <div className="max-w-6xl mx-auto pb-10">
            <button
                onClick={() => navigate("/restaurant/menu/items")}
                className="mb-4 flex items-center gap-2 text-sm text-gray-500 hover:text-brand-600 transition-colors"
            >
                <FaArrowLeft /> Back to Menu
            </button>

            <PageHeader
                title={item.name}
                subtitle="Detailed view of the menu item."
                action={
                    <Button onClick={() => navigate(`/restaurant/menu/edit/${id}`)}>
                        <FaEdit className="mr-2" /> Edit Dish
                    </Button>
                }
            />

            <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Image & Quick Stats */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Image Card */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden p-2">
                        <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-gray-100">
                            {item.imageUrl ? (
                                <img
                                    src={getImageUrl(item.imageUrl)}
                                    alt={item.name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="flex items-center justify-center h-full text-gray-400">
                                    <FaUtensils className="text-4xl" />
                                </div>
                            )}
                            {/* Badges Overlay */}
                            <div className="absolute top-3 right-3 flex flex-col gap-2">
                                {item.isRecommended && (
                                    <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-full shadow-sm flex items-center gap-1">
                                        <FaStar /> Recommended
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Quick Stats Card */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Quick Stats</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl text-center">
                                <span className="block text-gray-400 text-xs uppercase font-bold tracking-wider">Prep Time</span>
                                <div className="flex items-center justify-center gap-1 text-gray-700 dark:text-gray-200 font-bold mt-1">
                                    <FaClock className="text-brand-500" />
                                    {item.preparationTime}m
                                </div>
                            </div>
                            <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl text-center">
                                <span className="block text-gray-400 text-xs uppercase font-bold tracking-wider">Calories</span>
                                <div className="flex items-center justify-center gap-1 text-gray-700 dark:text-gray-200 font-bold mt-1">
                                    <FaFire className="text-orange-500" />
                                    {item.calories}
                                </div>
                            </div>
                            <div className="col-span-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-xl flex items-center justify-between px-4">
                                <span className="text-green-700 dark:text-green-400 font-medium">Base Price</span>
                                <span className="text-xl font-black text-green-700 dark:text-green-400">${item.price}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Details, Variants, Addons */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Main Details Card */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8">
                        <div className="flex flex-wrap items-center gap-3 mb-4">
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-2 ${item.isVeg ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {item.isVeg ? <><FaLeaf /> Vegetarian</> : <><FaDrumstickBite /> Non-Veg</>}
                            </span>
                            {item.containsEgg && (
                                <span className="px-3 py-1 rounded-full text-sm font-semibold bg-yellow-100 text-yellow-700">Contains Egg</span>
                            )}
                            <span className="px-3 py-1 rounded-full text-sm font-semibold bg-orange-100 text-orange-700 flex items-center gap-1">
                                <FaFire className={item.spiceLevel > 0 ? 'text-orange-500' : 'text-gray-400'} />
                                Spice Level: {['None', 'Mild', 'Medium', 'Hot'][item.spiceLevel] || 'N/A'}
                            </span>
                        </div>

                        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-2">Description</h2>
                        <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-6">
                            {item.description || "No description provided."}
                        </p>

                        <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-3">Tags</h2>
                        <div className="flex flex-wrap gap-2">
                            {item.tags && Array.isArray(item.tags) && item.tags.length > 0 ? (
                                item.tags.map((tag, i) => (
                                    <span key={i} className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg text-sm">
                                        #{tag}
                                    </span>
                                ))
                            ) : (
                                <span className="text-gray-400 italic text-sm">No tags</span>
                            )}
                        </div>
                    </div>

                    {/* Variants & Addons Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Variants */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                            <h3 className="font-bold text-gray-800 dark:text-white mb-4 flex items-center justify-between">
                                <span>Portion Sizes</span>
                                <span className="text-xs font-normal text-gray-400">{item.variants?.length || 0} Options</span>
                            </h3>
                            <div className="space-y-3">
                                {item.variants && item.variants.length > 0 ? (
                                    item.variants.map((v, i) => (
                                        <div key={i} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                                            <span className="font-medium text-gray-700 dark:text-gray-200">{v.name}</span>
                                            <span className="font-bold text-gray-900 dark:text-white">${v.price}</span>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-4 text-gray-400 italic">No variants (Standard size)</div>
                                )}
                            </div>
                        </div>

                        {/* Addons */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                            <h3 className="font-bold text-gray-800 dark:text-white mb-4 flex items-center justify-between">
                                <span>Extra Add-ons</span>
                                <span className="text-xs font-normal text-gray-400">{item.addons?.length || 0} Options</span>
                            </h3>
                            <div className="space-y-3">
                                {item.addons && item.addons.length > 0 ? (
                                    item.addons.map((a, i) => (
                                        <div key={i} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                                            <span className="font-medium text-gray-700 dark:text-gray-200">{a.name}</span>
                                            <span className="font-bold text-green-600">+${a.price}</span>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-4 text-gray-400 italic">No extra add-ons</div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
