import { Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import WebLayout from "./WebLayout";

export default function WebRoutes() {
    return (
        <Routes>
            <Route element={<WebLayout />}>
                <Route index element={<Home />} />
            </Route>
        </Routes>
    );
}