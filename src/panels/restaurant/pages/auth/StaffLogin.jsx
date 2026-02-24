import React, { useState, useEffect } from "react";
import Button from "../../../../components/ui/button/Button";
import { FaUserLock, FaBuilding, FaSearch, FaArrowRight, FaStore } from "react-icons/fa";
import { useAuth } from "../../../../contexts/AuthContext";
import { useNavigate, useSearchParams } from "react-router-dom";
import Swal from "sweetalert2";
import axios from "axios";

// Config
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export default function StaffLogin() {
    const [phone, setPhone] = useState("");
    const [pin, setPin] = useState("");
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    // Restaurant State
    const restaurantIdParam = searchParams.get("restaurantId");
    const [restaurantId, setRestaurantId] = useState(restaurantIdParam || null);
    const [restaurantName, setRestaurantName] = useState(null);

    // Search State
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);

    useEffect(() => {
        if (restaurantIdParam) {
            setRestaurantId(restaurantIdParam);
            fetchRestaurantDetails(restaurantIdParam);
        }
    }, [restaurantIdParam]);

    const fetchRestaurantDetails = async (id) => {
        try {
            const res = await axios.get(`${API_URL}/public/restaurant/${id}`);
            if (res.data?.data) {
                setRestaurantName(res.data.data.name);
            }
        } catch (error) {
            console.error("Failed to fetch restaurant", error);
            // If invalid ID, maybe reset?
            setRestaurantId(null);
            setRestaurantName(null);
            Swal.fire("Error", "Invalid Restaurant Link", "error");
        }
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        if (searchQuery.length < 3) return;

        setSearching(true);
        try {
            const res = await axios.get(`${API_URL}/public/restaurant/search?query=${searchQuery}`);
            setSearchResults(res.data?.data || []);
        } catch (error) {
            console.error(error);
        } finally {
            setSearching(false);
        }
    };

    const selectRestaurant = (restaurant) => {
        setRestaurantId(restaurant.id);
        setRestaurantName(restaurant.name);
        setSearchParams({ restaurantId: restaurant.id }); // Update URL for refresh safety
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!restaurantId) return;

        setLoading(true);
        try {
            // Call API directly or via service
            const response = await axios.post(`${API_URL}/auth/staff-login`, {
                phone,
                pin,
                restaurantId // Enforce check
            });

            const userData = response.data.data.user;
            const token = response.data.data.token;

            // Login context expects { ...user, token }
            // The second argument in login(data, role) is 'role', not token.
            // userData already has role='staff', so we can pass null or 'staff' as 2nd arg.
            await login({ ...userData, token }, 'staff');

            // Redirect will be handled by AuthContext or we force it here
            navigate("/staff/kitchen");

        } catch (error) {
            console.error(error);
            Swal.fire("Login Failed", error.response?.data?.message || "Invalid Phone or PIN", "error");
        } finally {
            setLoading(false);
        }
    };

    // --- RENDER: SELECT RESTAURANT ---
    if (!restaurantId) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 px-4">
                <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
                    <div className="bg-brand-600 p-8 text-center">
                        <div className="mx-auto w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4 backdrop-blur-sm">
                            <FaStore className="text-3xl text-white" />
                        </div>
                        <h2 className="text-2xl font-bold text-white">Select Restaurant</h2>
                        <p className="text-brand-100 mt-2">Find where you work to login</p>
                    </div>

                    <div className="p-8">
                        <form onSubmit={handleSearch} className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Search Restaurant
                            </label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="block w-full pl-4 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    placeholder="Enter restaurant name..."
                                    minLength={3}
                                />
                                <button
                                    type="submit"
                                    className="absolute right-2 top-2 p-2 text-gray-400 hover:text-brand-500"
                                >
                                    {searching ? <div className="animate-spin h-5 w-5 border-2 border-brand-500 rounded-full border-t-transparent"></div> : <FaSearch />}
                                </button>
                            </div>
                        </form>

                        <div className="space-y-3 max-h-60 overflow-y-auto">
                            {searchResults.map(restaurant => (
                                <button
                                    key={restaurant.id}
                                    onClick={() => selectRestaurant(restaurant)}
                                    className="w-full flex items-center p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg border border-transparent hover:border-gray-200 transition-all text-left group"
                                >
                                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center mr-3 overflow-hidden">
                                        {restaurant.logo ? (
                                            <img src={restaurant.logo} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <FaBuilding className="text-gray-400" />
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-bold text-gray-800 dark:text-white group-hover:text-brand-600">{restaurant.name}</h4>
                                        <p className="text-xs text-gray-500 truncate">{restaurant.address || 'No address'}</p>
                                    </div>
                                    <FaArrowRight className="text-gray-300 group-hover:text-brand-500" />
                                </button>
                            ))}
                            {searchResults.length === 0 && searchQuery.length > 2 && !searching && (
                                <p className="text-center text-gray-400 text-sm py-4">No restaurants found.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // --- RENDER: LOGIN FORM ---
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 px-4">
            <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden animate-fade-in">
                <div className="bg-brand-600 p-8 text-center relative">
                    <button
                        onClick={() => {
                            setRestaurantId(null);
                            setRestaurantName(null);
                            setSearchParams({});
                        }}
                        className="absolute top-4 left-4 text-white/70 hover:text-white text-sm hover:underline"
                    >
                        Change Restaurant
                    </button>

                    <div className="mx-auto w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4 backdrop-blur-sm">
                        <FaUserLock className="text-3xl text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">
                        {restaurantName || "Kitchen Staff Login"}
                    </h2>
                    <p className="text-brand-100 mt-2">Enter your mobile number and PIN</p>
                </div>

                <div className="p-8">
                    <form onSubmit={handleLogin} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Mobile Number
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FaBuilding className="text-gray-400" />
                                </div>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    placeholder="Enter mobile number"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Your PIN
                            </label>
                            <div className="flex justify-center gap-2">
                                <input
                                    type="password"
                                    value={pin}
                                    onChange={(e) => setPin(e.target.value)}
                                    className="block w-full text-center text-2xl tracking-widest py-3 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white font-mono"
                                    placeholder="••••"
                                    maxLength={6}
                                    required
                                />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={loading}
                            isLoading={loading}
                            className="w-full py-3 text-lg"
                        >
                            Login to Kitchen
                        </Button>
                    </form>

                    <div className="mt-6 text-center">
                        <a href="/login" className="text-sm text-gray-500 hover:text-brand-600 dark:text-gray-400">
                            Are you an owner? Login here
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
