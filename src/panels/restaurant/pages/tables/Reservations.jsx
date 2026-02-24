import React from "react";
import PageHeader from "../../components/shared/PageHeader";
import DataTable from "../../components/shared/DataTable";
import { FaCalendarAlt } from "react-icons/fa";

const reservations = [
    { id: 1, guest: "John Doe", time: "19:00", date: "Today", size: 4, contact: "+1 234 567 890", status: "Confirmed" },
    { id: 2, guest: "Sarah Smith", time: "20:30", date: "Today", size: 2, contact: "+1 987 654 321", status: "Pending" },
    { id: 3, guest: "Mike Ross", time: "13:00", date: "Tomorrow", size: 8, contact: "+1 555 000 000", status: "Confirmed" },
];

export default function Reservations() {
    const columns = [
        { header: "Guest Name", accessor: "guest", render: (row) => <span className="font-bold text-gray-800 dark:text-gray-200">{row.guest}</span> },
        { header: "Date & Time", accessor: "time", render: (row) => <span className="text-sm">{row.date} @ {row.time}</span> },
        { header: "Size", accessor: "size", render: (row) => <span className="text-sm">{row.size} Guests</span> },
        { header: "Contact", accessor: "contact" },
        {
            header: "Status",
            accessor: "status",
            render: (row) => <span className={`text-xs font-bold px-2 py-1 rounded ${row.status === 'Confirmed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{row.status}</span>
        },
    ];

    return (
        <div>
            <PageHeader title="Reservations" subtitle="Upcoming table bookings." icon={<FaCalendarAlt />} onAdd={() => { }} addLabel="New Booking" />
            <DataTable columns={columns} data={reservations} onEdit={() => { }} onDelete={() => { }} />
        </div>
    );
}
