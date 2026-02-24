import React from "react";
import { FaTimes, FaPrint, FaReceipt } from "react-icons/fa";
import { createPortal } from "react-dom";
import Button from "../../../../components/ui/button/Button";
import Price from "../../../../components/common/Price";

const OrderDetailsModal = ({ order, onClose }) => {
    if (!order) return null;

    const currencySymbol = localStorage.getItem('vira_currency_symbol') || '₹';

    const handlePrint = () => {
        // Create a printable window
        const printWindow = window.open('', '', 'width=400,height=600');
        if (!printWindow) {
            alert('Please allow popups for this site to print the receipt.');
            return;
        }

        printWindow.document.write('<html><head><title>Receipt</title>');
        printWindow.document.write('<style>');
        printWindow.document.write(`
            @media print {
                @page { margin: 0; size: auto; }
                body { margin: 10px; }
            }
            body { font-family: 'Courier New', monospace; padding: 20px; color: #000; }
            .header { text-align: center; margin-bottom: 20px; }
            .header h2 { margin: 0; font-size: 1.5em; text-transform: uppercase; }
            .header p { margin: 5px 0; font-size: 0.9em; }
            .divider { border-top: 1px dashed #000; margin: 10px 0; }
            .item { display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 0.9em; }
            .sub-item { font-size: 0.8em; margin-left: 10px; color: #555; }
            .total-section { margin-top: 10px; }
            .total-row { display: flex; justify-content: space-between; font-weight: bold; margin-bottom: 5px; }
            .footer { text-align: center; margin-top: 20px; font-size: 0.8em; }
        `);
        printWindow.document.write('</style></head><body>');

        printWindow.document.write(`
            <div class="header">
                <h2>${order.restaurant?.name || "Restaurant"}</h2>
                <div class="divider"></div>
                <p>Order #${order.idx || order.id.slice(0, 6)}</p>
                <p>${new Date(order.createdAt).toLocaleString()}</p>
                <p>${order.table?.name ? `Table: ${order.table.name}` : "Takeaway"}</p>
            </div>
            <div class="divider"></div>
        `);

        order.items.forEach(item => {
            printWindow.document.write(`
                <div class="item">
                    <span>${item.quantity}x ${item.menuItem?.name}</span>
                    <span>${currencySymbol}${(item.price * item.quantity).toFixed(2)}</span>
                </div>
            `);

            if (item.variantName) {
                printWindow.document.write(`<div class="sub-item">Var: ${item.variantName}</div>`);
            }

            if (item.addons && Array.isArray(item.addons)) {
                item.addons.forEach(addon => {
                    printWindow.document.write(`<div class="sub-item">+ ${addon.name} (${currencySymbol}${Number(addon.price).toFixed(2)})</div>`);
                });
            }
        });

        printWindow.document.write(`
            <div class="divider"></div>
            <div class="total-section">
                <div class="item">
                    <span>Subtotal</span>
                    <span>${currencySymbol}${Number(order.subTotal || order.totalAmount).toFixed(2)}</span>
                </div>
                ${Number(order.taxRate) > 0 || Number(order.taxAmount) > 0 ? `
                <div class="item">
                    <span>Tax ${Number(order.taxRate) > 0 ? `(${Number(order.taxRate)}%)` : ''}</span>
                    <span>${currencySymbol}${Number(order.taxAmount).toFixed(2)}</span>
                </div>
                ` : ''}
                <div class="divider"></div>
                <div class="total-row" style="font-size: 1.2em;">
                    <span>Total</span>
                    <span>${currencySymbol}${Number(order.totalAmount).toFixed(2)}</span>
                </div>
            </div>
            <div class="divider"></div>
            <div class="footer">
                Thank you for dining with us!
            </div>
        `);

        printWindow.document.write('</body></html>');
        printWindow.document.close();

        // Wait for content to load before printing
        setTimeout(() => {
            printWindow.focus();
            printWindow.print();
            // printWindow.close(); // Optional: Close after print
        }, 500);
    };

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-scale-in dark:bg-gray-800">
                <div className="flex justify-between items-center p-4 border-b border-gray-100 dark:border-gray-700">
                    <h3 className="text-lg font-bold flex items-center gap-2 text-gray-800 dark:text-white">
                        <FaReceipt className="text-brand-500" /> Order Details #{order.idx}
                    </h3>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full dark:hover:bg-gray-700 transition">
                        <FaTimes className="text-gray-500" />
                    </button>
                </div>

                <div className="p-6 max-h-[70vh] overflow-y-auto">
                    <div className="flex justify-between mb-4 text-sm text-gray-500 dark:text-gray-400">
                        <span>Status: <strong className="uppercase">{order.status}</strong></span>
                        <span>{new Date(order.createdAt).toLocaleString()}</span>
                    </div>

                    <div className="space-y-4">
                        {order.items.map((item, i) => (
                            <div key={i} className="flex justify-between items-start border-b border-dashed border-gray-100 pb-2 dark:border-gray-700 last:border-0">
                                <div>
                                    <div className="font-medium text-gray-800 dark:text-white">
                                        {item.quantity}x {item.menuItem?.name}
                                    </div>
                                    {item.variantName && (
                                        <div className="text-xs text-gray-500 font-medium">
                                            Variant: {item.variantName}
                                        </div>
                                    )}
                                    {item.addons && Array.isArray(item.addons) && item.addons.length > 0 && (
                                        <div className="text-xs text-gray-400 mt-1">
                                            {item.addons.map((addon, idx) => (
                                                <div key={idx}>+ {addon.name} (<Price amount={addon.price} />)</div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div className="font-bold text-gray-700 dark:text-gray-300">
                                    <Price amount={Number(item.price) * item.quantity} />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex justify-between items-center text-sm text-gray-600 dark:text-gray-400 mb-2">
                            <span>Subtotal</span>
                            <Price amount={order.subTotal || order.totalAmount} />
                        </div>
                        {(Number(order.taxRate) > 0 || Number(order.taxAmount) > 0) && (
                            <div className="flex justify-between items-center text-sm text-gray-600 dark:text-gray-400 mb-2">
                                <span>Tax {Number(order.taxRate) > 0 ? `(${Number(order.taxRate)}%)` : ''}</span>
                                <Price amount={order.taxAmount} />
                            </div>
                        )}
                        <div className="flex justify-between items-center text-xl font-bold text-brand-600 dark:text-brand-400 pt-2 border-t border-dashed border-gray-200 dark:border-gray-700">
                            <span>Total</span>
                            <Price amount={order.totalAmount} />
                        </div>
                    </div>

                    {order.customerName && (
                        <div className="mt-6 bg-gray-50 p-4 rounded-xl dark:bg-gray-700/50">
                            <h4 className="text-xs font-bold uppercase text-gray-400 mb-2">Customer Details</h4>
                            <p className="font-medium text-gray-800 dark:text-white">{order.customerName || order.customer?.name}</p>
                            {order.customerPhone && <p className="text-sm text-gray-500">{order.customerPhone}</p>}
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-gray-100 dark:border-gray-700 flex gap-3">
                    <Button variant="secondary" onClick={handlePrint} className="flex-1 flex justify-center items-center gap-2">
                        <FaPrint /> Print Receipt
                    </Button>
                    <Button onClick={onClose} className="flex-1">Close</Button>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default OrderDetailsModal;
