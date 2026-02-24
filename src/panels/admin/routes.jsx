import { Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard.jsx";
import AdminLayout from "./layout/AdminLayout.jsx";
import UsersList from "./pages/user/UsersList.jsx";
import AdminProfile from "./pages/profile/AdminProfile.jsx";
import PageNotFound from "../../components/common/PageNotFound.jsx";
import AddCMSPage from "./pages/cms/pages/AddCMSPage.jsx";
import EditCMSPage from "./pages/cms/pages/EditCMSPage.jsx";
import CmsPagesList from "./pages/cms/pages/CmsPagesList.jsx";
import CmsPageView from "./pages/cms/pages/CmsPageView.jsx";
import AddUser from "./pages/user/AddUser.jsx";
import EditUser from "./pages/user/EditUser.jsx";
import ViewRestaurant from "./pages/restaurant/ViewRestaurant.jsx";
import AddRestaurant from "./pages/restaurant/AddRestaurant.jsx";
import EditRestaurant from "./pages/restaurant/EditRestaurant.jsx";
import RestaurantList from "./pages/restaurant/RestaurantList.jsx";


export default function AdminRoutes() {
    return (
        <Routes>
            <Route element={<AdminLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="profile" element={<AdminProfile />} />

                {/* Restaurant Routes (Replaces User) */}
                <Route path="restaurant/list" element={<RestaurantList />} />
                <Route path="restaurant/add" element={<AddRestaurant />} />
                <Route path="restaurant/edit/:id" element={<EditRestaurant />} />
                <Route path="restaurant/view/:id" element={<ViewRestaurant />} />

                {/* Legacy User Routes (Optional: Redirect or Open for now) */}
                {/* <Route path="user/list/:page" element={<UsersList />} /> */}


                {/* CMS Routes */}
                <Route path="cms">
                    <Route path="page/list/:page" element={<CmsPagesList />} />
                    <Route path="page/add" element={<AddCMSPage />} />
                    <Route path="page/edit/:id" element={<EditCMSPage />} />
                    <Route path="page/view/:id" element={<CmsPageView />} />
                </Route>

                <Route path="*" element={<PageNotFound redirectTo="/admin" />} />
            </Route>
        </Routes>
    );
}
