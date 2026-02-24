import React from "react";
import PageHeader from "../../components/shared/PageHeader";
import Button from "../../../../components/ui/button/Button";
import { FaSave, FaStore } from "react-icons/fa";

export default function RestaurantProfile() {
    return (
        <div>
            <PageHeader title="Restaurant Profile" subtitle="Manage your business details." icon={<FaStore />} />

            <div className="bg-white rounded-2xl shadow-theme-sm border border-gray-100 p-6 md:p-8 max-w-4xl dark:bg-gray-800 dark:border-gray-700">
                <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>

                    <div className="flex items-center gap-6 mb-8">
                        <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center border-2 border-dashed border-gray-300 cursor-pointer hover:border-brand-500 transition-colors dark:bg-gray-700 dark:border-gray-600">
                            <span className="text-xs font-bold text-gray-500">Upload Logo</span>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-800 dark:text-white">Restaurant Brand</h3>
                            <p className="text-sm text-gray-500">This logo will appear in invoices and the app.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Restaurant Name</label>
                            <input type="text" defaultValue="Spicy Delight" className="input-field w-full px-4 py-2 border rounded-xl dark:bg-gray-900 dark:border-gray-600 dark:text-white" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Phone Number</label>
                            <input type="text" defaultValue="+1 234 567 890" className="input-field w-full px-4 py-2 border rounded-xl dark:bg-gray-900 dark:border-gray-600 dark:text-white" />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Address</label>
                            <input type="text" defaultValue="123 Food Street, Culinary City, New York" className="input-field w-full px-4 py-2 border rounded-xl dark:bg-gray-900 dark:border-gray-600 dark:text-white" />
                        </div>
                    </div>

                    <div className="flex justify-end pt-4">
                        <Button>
                            <FaSave className="mr-2" /> Save Changes
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
