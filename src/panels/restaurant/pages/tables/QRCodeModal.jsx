import React, { useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { FaPrint, FaTimes } from 'react-icons/fa';
import Button from '../../../../components/ui/button/Button';

export default function QRCodeModal({ isOpen, onClose, table, restaurantId }) {
    const qrRef = useRef();

    if (!isOpen || !table) return null;

    const qrUrl = `${window.location.origin}/r/${restaurantId}/t/${table.id}`;

    const handlePrint = () => {
        const canvas = qrRef.current.querySelector('canvas');
        const pngUrl = canvas.toDataURL("image/png");

        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Table ${table.name} - QR Code</title>
                    <style>
                        body {
                            display: flex;
                            flex-direction: column;
                            align-items: center;
                            justify-content: center;
                            font-family: sans-serif;
                            height: 100vh;
                            margin: 0;
                        }
                        .container {
                            text-align: center;
                            border: 2px solid #000;
                            padding: 40px;
                            border-radius: 20px;
                        }
                        h1 { font-size: 24px; margin-bottom: 10px; }
                        h2 { font-size: 18px; color: #555; margin-bottom: 30px; }
                        img { width: 300px; height: 300px; }
                        .scan-text { margin-top: 20px; font-weight: bold; font-size: 16px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <h1>${table.name}</h1>
                        <h2>Scan to Order</h2>
                        <img src="${pngUrl}" />
                        <p class="scan-text">ViRa Restaurant</p>
                    </div>
                    <script>
                        window.onload = () => {
                            window.print();
                            window.onafterprint = () => window.close();
                        }
                    </script>
                </body>
            </html>
        `);
        printWindow.document.close();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-bold text-lg">QR Code for {table.name}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <FaTimes />
                    </button>
                </div>

                <div className="p-8 flex flex-col items-center justify-center space-y-6" ref={qrRef}>
                    <div className="p-4 bg-white border-2 border-brand-500 rounded-xl shadow-lg">
                        <QRCodeCanvas
                            value={qrUrl}
                            size={200}
                            level={"H"}
                            includeMargin={true}
                        />
                    </div>
                    <p className="text-center text-sm text-gray-500 max-w-[200px] break-all">
                        {qrUrl}
                    </p>
                </div>

                <div className="p-4 border-t border-gray-100 flex gap-3 bg-gray-50">
                    <Button variant="outline" className="flex-1" onClick={onClose}>
                        Close
                    </Button>
                    <Button onClick={handlePrint} className="flex-1 flex items-center justify-center gap-2">
                        <FaPrint /> Print
                    </Button>
                    <a
                        href={qrUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 flex items-center justify-center gap-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition px-4 font-medium text-sm"
                    >
                        Visit
                    </a>
                </div>
            </div>
        </div>
    );
}
