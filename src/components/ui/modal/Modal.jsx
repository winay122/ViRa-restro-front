import React, { useRef, useEffect } from "react";
import { createPortal } from "react-dom";

const Modal = ({
    isOpen,
    onClose,
    children,
    className = "",
    showCloseButton = true,
    isFullscreen = false,
    title // Added title prop back to support existing usages where title might be passed, though children usually contain body. 
    // If the user's design relies on title being part of children, this is unused.
    // But to be safe if I want to render a header I would need it. 
    // Looking at the SVG close button, it seems the user's snippet is a "clean slate" container.
    // Existing ViewRestaurant usage passes `title`. 
    // I will add a Header section IF title is present, consistent with previous behavior but using new styles.
}) => {
    const modalRef = useRef(null);

    useEffect(() => {
        const handleEscape = (event) => {
            if (event.key === "Escape") {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener("keydown", handleEscape);
            document.body.style.overflow = "hidden";
        }

        return () => {
            document.removeEventListener("keydown", handleEscape);
            document.body.style.overflow = "unset";
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const contentClasses = isFullscreen
        ? "w-full h-full"
        : "relative w-full max-w-lg rounded-3xl bg-white dark:bg-gray-900 shadow-xl border border-gray-100 dark:border-gray-800";

    return createPortal(
        <div className="fixed inset-0 z-[99999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 font-sans">
            {/* Backdrop */}
            {!isFullscreen && (
                <div
                    className="fixed inset-0 h-full w-full bg-gray-400/50 dark:bg-black/60 backdrop-blur-[6px] transition-all"
                    onClick={onClose}
                ></div>
            )}

            {/* Modal Content */}
            <div
                ref={modalRef}
                className={`${contentClasses} ${className} transform transition-all`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header - Added to support title prop if passed */}
                {title && (
                    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
                    </div>
                )}

                {showCloseButton && (
                    <button
                        onClick={onClose}
                        className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-900 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
                    >
                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                fillRule="evenodd"
                                clipRule="evenodd"
                                d="M6.04289 16.5413C5.65237 16.9318 5.65237 17.565 6.04289 17.9555C6.43342 18.346 7.06658 18.346 7.45711 17.9555L11.9987 13.4139L16.5408 17.956C16.9313 18.3466 17.5645 18.3466 17.955 17.956C18.3455 17.5655 18.3455 16.9323 17.955 16.5418L13.4129 11.9997L17.955 7.4576C18.3455 7.06707 18.3455 6.43391 17.955 6.04338C17.5645 5.65286 16.9313 5.65286 16.5408 6.04338L11.9987 10.5855L7.45711 6.0439C7.06658 5.65338 6.43342 5.65338 6.04289 6.0439C5.65237 6.43442 5.65237 7.06759 6.04289 7.45811L10.5845 11.9997L6.04289 16.5413Z"
                                fill="currentColor"
                            />
                        </svg>
                    </button>
                )}

                <div className="p-6">
                    {children}
                </div>
            </div>
        </div>,
        document.body
    );
};

export default Modal;
