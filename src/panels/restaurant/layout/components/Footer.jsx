import React from "react";

export default function Footer() {
    return (
        <footer className="mt-auto py-6 text-center text-xs text-gray-400 dark:text-gray-600">
            <p>&copy; {new Date().getFullYear()} RestoManager. All rights reserved.</p>
        </footer>
    );
}
