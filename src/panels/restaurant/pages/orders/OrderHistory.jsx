
import React, { useState, useEffect } from "react";
import PageHeader from "../../components/shared/PageHeader";
import DataTable from "../../components/shared/DataTable";
import { FaHistory, FaSearch, FaFilter } from "react-icons/fa";
import { getOrders } from "../../services/orderService";
import Button from "../../../../components/ui/button/Button";
import OrderDetailsModal from "../../components/orders/OrderDetailsModal";
import Price from "../../../../components/common/Price";

export default function OrderHistory() {
    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    useEffect(() => {
        fetchHistory();
    }, [page, search, statusFilter]);

    const fetchHistory = async () => {
        setLoading(true);
        try {
            // Sort by createdAt DESC for history
            const res = await getOrders({
                page,
                limit: 10,
                search,
                status: statusFilter,
                sortBy: 'createdAt',
                sortOrder: 'desc'
            });
            // API returns { data: [...], meta: { total, page, limit, totalPages } }
            // Axios interceptor returns the body.
            setOrders(res.data || []);
            if (res.meta) {
                setTotalPages(res.meta.totalPages);
            }
        } catch (error) {
            console.error("Failed to fetch order history", error);
        } finally {
            setLoading(false);
        }
    };

    const columns = [
        {
            header: "Order ID",
            accessor: "id",
            render: (row) => (
                <div>
                    <span className="font-mono font-bold">#{row.idx || row.id.substring(0, 6)}</span>
                    {/* <div className="text-[10px] text-gray-400">{row.id}</div> */}
                </div>
            )
        },
        {
            header: "Date & Time",
            accessor: "createdAt",
            render: (row) => new Date(row.createdAt).toLocaleString()
        },
        {
            header: "Table / Customer",
            accessor: "table",
            render: (row) => (
                <div>
                    <div>{row.table?.name || 'Takeaway'}</div>
                    {row.customerName && <div className="text-xs text-gray-500">{row.customerName}</div>}
                </div>
            )
        },
        {
            header: "Items",
            accessor: "items",
            render: (row) => (
                <div className="max-w-[200px] truncate" title={row.items?.map(i => i.menuItem?.name).join(', ')}>
                    {row.items?.length} Items ({row.items?.map(i => i.menuItem?.name).join(', ')})
                </div>
            )
        },

        {
            header: "Total Amount",
            accessor: "totalAmount",
            render: (row) => <span className="font-bold text-green-600"><Price amount={row.totalAmount} /></span>
        },
        {
            header: "Status",
            accessor: "status",
            render: (row) => {
                const colors = {
                    PENDING: 'bg-yellow-100 text-yellow-700',
                    PREPARING: 'bg-orange-100 text-orange-700',
                    READY: 'bg-blue-100 text-blue-700',
                    SERVED: 'bg-purple-100 text-purple-700',
                    COMPLETED: 'bg-green-100 text-green-700',
                    CANCELLED: 'bg-red-100 text-red-700'
                };
                return <span className={`text-xs font-bold px-2 py-1 rounded ${colors[row.status] || 'bg-gray-100'}`}>{row.status}</span>;
            }
        },
    ];

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <PageHeader title="Order History" subtitle="Past order records." icon={<FaHistory />} />
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="flex-1 relative">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by ID, Table, Customer..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-1 focus:ring-brand-500 outline-none"
                    />
                </div>
                <div className="w-full sm:w-48 relative">
                    <FaFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-1 focus:ring-brand-500 outline-none appearance-none"
                    >
                        <option value="">All Statuses</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="SERVED">Served</option>
                        <option value="CANCELLED">Cancelled</option>
                        <option value="PENDING">Pending</option>
                    </select>
                </div>
            </div>

            <DataTable
                columns={columns}
                data={orders}
                pagination={{
                    currentPage: page,
                    totalPages: totalPages,
                    onPageChange: (p) => setPage(p)
                }}
                loading={loading}
                emptyMessage="No orders found matching your criteria."
                onView={(order) => setSelectedOrder(order)}
            />

            {selectedOrder && (
                <OrderDetailsModal
                    order={selectedOrder}
                    onClose={() => setSelectedOrder(null)}
                />
            )}
        </div>
    );
}
