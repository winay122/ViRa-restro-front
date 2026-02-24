import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/shared/PageHeader";
import DataTable from "../../components/shared/DataTable";
import Pagination from "../../components/shared/Pagination";
import FilterBar from "../../components/shared/FilterBar";
import { FaUtensils } from "react-icons/fa";
import { getMenuItems, deleteMenuItem, getCategories } from "../../services/menuService";
import Swal from "sweetalert2";

export default function MenuItems() {
    const navigate = useNavigate();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);

    // Filters & Pagination State
    const [search, setSearch] = useState("");
    const [filters, setFilters] = useState({
        categoryId: "",
        isVeg: "",
        isAvailable: ""
    });
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 1
    });

    // Debounce Search
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchItems(1); // Reset to page 1 on new search
        }, 500);
        return () => clearTimeout(timer);
    }, [search, filters]);

    // Initial Load
    useEffect(() => {
        fetchResources();
    }, []);

    const fetchResources = async () => {
        try {
            const cats = await getCategories();
            setCategories(Array.isArray(cats) ? cats : []);
        } catch (error) {
            console.error("Failed to fetch categories", error);
        }
    };

    const fetchItems = async (page = pagination.page) => {
        setLoading(true);
        try {
            const params = {
                page,
                limit: pagination.limit,
                search,
                ...filters
            };
            // Clean empty filters
            Object.keys(params).forEach(key => {
                if (params[key] === "") delete params[key];
            });

            const res = await getMenuItems(params);

            if (res.items) {
                setItems(res.items);
                if (res.pagination) {
                    setPagination(prev => ({
                        ...prev,
                        page: res.pagination.page,
                        total: res.pagination.total,
                        totalPages: res.pagination.totalPages
                    }));
                }
            } else if (Array.isArray(res)) {
                // Fallback if backend returns simple array (e.g. old getMenuItems)
                setItems(res);
            }
        } catch (error) {
            console.error("Failed to fetch items", error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.totalPages) {
            fetchItems(newPage);
        }
    };

    const handleResetFilters = () => {
        setSearch("");
        setFilters({
            categoryId: "",
            isVeg: "",
            isAvailable: ""
        });
        // fetchItems(1) will be triggered by useEffect due to state change
    };

    const columns = [
        {
            header: "Dish Name",
            accessor: "name",
            render: (row) => {
                const getImageUrl = (path) => {
                    if (!path) return `https://placehold.co/100x100?text=${row.name?.charAt(0)}`;
                    if (path.startsWith("http")) return path;
                    const cleanPath = path.replace("public\\", "").replace("public/", "");
                    const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || "";
                    const normalizedPath = cleanPath.startsWith("/") ? cleanPath : `/${cleanPath}`;
                    return `${baseUrl}${normalizedPath}`;
                };

                return (
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gray-200 shrink-0 overflow-hidden">
                            <img src={getImageUrl(row.imageUrl)} alt={row.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                            <p className="font-bold text-gray-800 dark:text-gray-200">{row.name}</p>
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border 
                            ${row.isVeg ? 'border-green-200 text-green-600 bg-green-50' : 'border-red-200 text-red-600 bg-red-50'}`}>
                                {row.isVeg ? 'VEG' : 'NON-VEG'}
                            </span>
                        </div>
                    </div>
                )
            },
        },
        { header: "Category", accessor: "category.name", render: (row) => <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{row.category?.name || "Uncategorized"}</span> },
        { header: "Price", accessor: "price", render: (row) => <span className="font-bold text-gray-700 dark:text-gray-300">${row.price}</span> },
        {
            header: "Status",
            accessor: "isAvailable",
            render: (row) => (
                <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wide
                    ${row.isAvailable ? 'bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400' : 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400'}`
                }>
                    {row.isAvailable ? "Available" : "Unavailable"}
                </span>
            )
        },
    ];

    const handleDelete = async (row) => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: "Won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, delete it!"
        });

        if (result.isConfirmed) {
            try {
                await deleteMenuItem(row.id);
                Swal.fire("Deleted!", "Item has been deleted.", "success");
                fetchItems(pagination.page);
            } catch (error) {
                Swal.fire("Error!", "Failed to delete item.", "error");
            }
        }
    };

    return (
        <div>
            <PageHeader
                title="Menu Items"
                subtitle="Manage your dishes and pricing."
                icon={<FaUtensils />}
                onAdd={() => navigate("/restaurant/menu/add")}
                addLabel="Add Dish"
            />

            <FilterBar
                search={search}
                onSearchChange={setSearch}
                placeholder="Search items..."
                onReset={handleResetFilters}
                showReset={search || filters.categoryId || filters.isVeg || filters.isAvailable}
            >
                <select
                    name="categoryId"
                    value={filters.categoryId}
                    onChange={handleFilterChange}
                    className="px-3 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent text-sm text-gray-700 dark:text-gray-300 outline-none focus:border-brand-500 min-w-[140px]"
                >
                    <option value="">All Categories</option>
                    {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                </select>

                <select
                    name="isVeg"
                    value={filters.isVeg}
                    onChange={handleFilterChange}
                    className="px-3 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent text-sm text-gray-700 dark:text-gray-300 outline-none focus:border-brand-500 min-w-[120px]"
                >
                    <option value="">Any Diet</option>
                    <option value="true">Veg Only</option>
                    <option value="false">Non-Veg</option>
                </select>

                <select
                    name="isAvailable"
                    value={filters.isAvailable}
                    onChange={handleFilterChange}
                    className="px-3 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent text-sm text-gray-700 dark:text-gray-300 outline-none focus:border-brand-500 min-w-[120px]"
                >
                    <option value="">All Status</option>
                    <option value="true">Available</option>
                    <option value="false">Unavailable</option>
                </select>
            </FilterBar>

            <DataTable
                columns={columns}
                data={items}
                loading={loading}
                onEdit={(row) => navigate(`/restaurant/menu/edit/${row.id}`)}
                onDelete={handleDelete}
                onView={(row) => navigate(`/restaurant/menu/view/${row.id}`)}
            />

            <Pagination
                currentPage={pagination.page}
                totalPages={pagination.totalPages}
                totalItems={pagination.total}
                limit={pagination.limit}
                onPageChange={handlePageChange}
            />
        </div>
    );
}
