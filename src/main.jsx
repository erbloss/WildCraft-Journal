import React from "react";
import ReactDOM from "react-dom/client";
import {
    createBrowserRouter,
    RouterProvider,
} from "react-router-dom";

import "./styles/styles.css";
import "./styles/animations.css";

import { FeedbackProvider } from "./components/ui/Feedback";
import PageContainer from "./components/layout/PageContainer";
import NotFoundPage from "./components/ui/NotFoundPage";
import ProtectedRoute from "./features/auth/ProtectedRoute";

import LoginPage from "./features/auth/LoginPage";
import SignupPage from "@/features/auth/SignupPage";
import SignoutPage from "./features/auth/SignoutPage";
import HomePage from "./features/HomePage";
import DashboardPage from "@/features/journal/DashboardPage";
import CreateEntryPage from "@/features/journal/CreateEntryPage";
import EditEntryPage from "@/features/journal/EditEntryPage";
import SettingsPage from "./features/settings/SettingsPage";
import Recipes from "../src/features/recipes/Recipes";


const router = createBrowserRouter([
    {
        element: <PageContainer />,
        children: [
            {
                path: "/",
                element: <HomePage />,
            },
            // any URL that doesn't match a route above or below
            {
                path: "*",
                element: <NotFoundPage />,
            },
        ]
    },

    {
        path: "/login",
        element: <LoginPage />,
    },

    {
        path: "/signup",
        element: <SignupPage />,
    },

    // Authentication layer
    {
        element: <ProtectedRoute />,

        children: [
            // Layout layer
            {
                element: <PageContainer />,

                children: [
                    {
                        path: "/dashboard",
                        element: <DashboardPage />,
                    },
                    {
                        path: "/entries",
                        element: <CreateEntryPage />,
                    },
                    {
                        path: "/edit",
                        element: <EditEntryPage />,
                    },
                    {
                        path: "/edit/:id",
                        element: <EditEntryPage />,
                    },
                    {
                        path: "/signout",
                        element: <SignoutPage />,
                    },
                    {
                        path: "/settings",
                        element: <SettingsPage />,
                    },
                    {
                        path: "/recipes",
                        element: <Recipes />,
                    }
                ],
            },
        ],
    },
]);


ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        {/* outside the router so toasts stay on screen across page changes */}
        <FeedbackProvider>
            <RouterProvider router={router} />
        </FeedbackProvider>
    </React.StrictMode>
);