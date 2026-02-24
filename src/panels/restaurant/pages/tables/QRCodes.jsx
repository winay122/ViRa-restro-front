import React from "react";
import PageHeader from "../../components/shared/PageHeader";
import DataTable from "../../components/shared/DataTable";
import { FaQrcode, FaPrint } from "react-icons/fa";

const tables = [
    { id: 1, name: "Table 01", link: "https://resto.com/menu/t01" },
    { id: 2, name: "Table 02", link: "https://resto.com/menu/t02" },
    { id: 3, name: "Table 03", link: "https://resto.com/menu/t03" },
    { id: 4, name: "VIP 1", link: "https://resto.com/menu/vip1" },
];

export default function QRCodes() {
    const columns = [
        { header: "Table Name", accessor: "name", render: (row) => <span className="font-bold">{row.name}</span> },
        { header: "Menu Link", accessor: "link", render: (row) => <a href="#" className="text-brand-500 hover:underline text-sm">{row.link}</a> },
        {
            header: "Action",
            accessor: "id",
            render: () => (
                <button className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 text-xs font-bold transition-colors dark:bg-gray-700 dark:text-gray-300">
                    <FaPrint /> Print QR
                </button>
            )
        },
    ];

    return (
        <div>
            <PageHeader title="QR Codes" subtitle="Manage and print table QR codes." icon={<FaQrcode />} />
            <DataTable columns={columns} data={tables} />
        </div>
    );
}
