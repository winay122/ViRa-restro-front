import React from "react";
import Button from "../../../../components/ui/button/Button";
import { FaPlus } from "react-icons/fa";

export default function PageHeader({
    title,
    subtitle,
    onAdd,
    addLabel = "Add New",
    icon
}) {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 animate-slide-up">
            <div>
                <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-3 dark:text-white">
                    {icon && <span className="text-brand-500 dark:text-brand-400 opacity-80">{icon}</span>}
                    {title}
                </h1>
                {subtitle && (
                    <p className="text-sm text-gray-500 mt-1 dark:text-gray-400">
                        {subtitle}
                    </p>
                )}
            </div>

            {onAdd && (
                <div className="shrink-0">
                    <Button
                        onClick={onAdd}
                        className="shadow-lg shadow-brand-500/20 hover:shadow-brand-500/40 transition-all active:scale-95"
                    >
                        <FaPlus className="mr-2" /> {addLabel}
                    </Button>
                </div>
            )}
        </div>
    );
}
