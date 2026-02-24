import { Outlet } from "react-router-dom";

export default function WebLayout() {
    return (
        <div className="flex h-screen">
            <div className="flex-1 flex flex-col">
                <header className="bg-red-500 text-white p-6 border-8 border-yellow-600">
                    <h1 className="text-2xl font-bold ">Web Panel..</h1>
                </header>
                <main className="p-4 overflow-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}