import React from "react";
import { Routes, Route } from "react-router-dom";
import Login from "@/components/Features/Auth/Login";
import Payments from "@/pages/Payments/Payments";
import Branches from "@/pages/Branches/Branches";
import Reports from "@/pages/Reports/Reports";
import Pocket from "@/pages/Pocket/Pocket";
import Transactions from "@/pages/Transactions/Transactions";
import Loans from "@/pages/Loans/Loans";
import ExchangeRate from "@/pages/ExchangeRate/ExchangeRate";
import Exchange from "@/pages/ExchangeRate/Exchange";
import UserProfile from "@/pages/UserProfile/UserProfile";
import Dashboard from "@/pages/Dashboard/Dashboard/Dashboard";
import AllUsers from "@/pages/Dashboard/UserManagement/AllUsers";
import UserDetails from "@/pages/Dashboard/UserManagement/UserDetails";
import AllAccounts from "@/pages/Dashboard/AccountManagement/AllAccounts";
import AllTransactions from "@/pages/Dashboard/TransactionManagement/AllTransactions";
import AccountDetails from "@/pages/Dashboard/AccountManagement/AccountDetails";
import AllLoans from "@/pages/Dashboard/LoanManagement/AllLoans";
import ModelResults from "@/pages/Dashboard/LoanManagement/ModelResults";
import LoanSettings from "@/pages/Dashboard/LoanManagement/LoanSettings";
import CreditCards from "@/pages/CreditCards/CreditCards";
import LoanDetails from "@/pages/Dashboard/LoanManagement/LoanDetails";
import PaymentReportPage from "@/pages/Reports/PaymentReportPage";
import AllExchanges from "@/pages/Dashboard/ExchangeManagement/AllExchanges";
import HomePage from "@/pages/Home/HomePage";
import ProtectedRoute from "./ProtectedRoute";
import { PERMISSIONS } from "@/util/permissions";
import TransactionsModelResult from "@/pages/Dashboard/TransactionManagement/TransactionsModelResult";
import Layout from "@/components/Layout/Layout";

function Router() {
    return (
        <Routes>
            {/* Public */}
            <Route index path="/login" element={<Login />} />

            {/* Protected */}
            <Route element={<Layout />}>
                <Route
                    path="/"
                    element={
                        <ProtectedRoute roles={["claient"]}>
                            <HomePage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/payments"
                    element={
                        <ProtectedRoute roles={["claient"]}>
                            <Payments />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/branches"
                    element={
                        <ProtectedRoute roles={["claient"]}>
                            <Branches />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/reports"
                    element={
                        <ProtectedRoute roles={["claient"]}>
                            <Reports />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/payments-reports"
                    element={
                        <ProtectedRoute roles={["claient"]}>
                            <PaymentReportPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/pocket"
                    element={
                        <ProtectedRoute roles={["claient"]}>
                            <Pocket />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/transactions"
                    element={
                        <ProtectedRoute roles={["claient", "admin", 'manager', 'teller']}>
                            <Transactions />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/loans"
                    element={
                        <ProtectedRoute roles={["claient", "admin", 'manager', 'teller']}>
                            <Loans />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/loan-details"
                    element={
                        <ProtectedRoute roles={["claient", "admin", 'manager', 'teller']}>
                            <LoanDetails />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/credit-cards"
                    element={
                        <ProtectedRoute roles={["claient"]}>
                            <CreditCards />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/exchange-rate"
                    element={
                        <ProtectedRoute roles={["claient"]}>
                            <ExchangeRate />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/exchange"
                    element={
                        <ProtectedRoute roles={["claient"]}>
                            <Exchange />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute roles={["claient"]}>
                            <UserProfile />
                        </ProtectedRoute>
                    }
                />

                {/* Employee routes */}
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute permission={PERMISSIONS.VIEW_DASHBOARDS}>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                {/* ===== USER MANAGEMENT ===== */}
                <Route
                    path="/users-management"
                    element={
                        <ProtectedRoute permission={PERMISSIONS.VIEW_USERS}>
                            <AllUsers />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/user-details"
                    element={
                        <ProtectedRoute permission={PERMISSIONS.VIEW_USER_DETAILS}>
                            <UserDetails />
                        </ProtectedRoute>
                    }
                />

                {/* ===== ACCOUNT MANAGEMENT ===== */}
                <Route
                    path="/accounts-management"
                    element={
                        <ProtectedRoute permission={PERMISSIONS.VIEW_ACCOUNTS}>
                            <AllAccounts />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/account-details"
                    element={
                        <ProtectedRoute permission={PERMISSIONS.VIEW_ACCOUNT_DETAILS}>
                            <AccountDetails />
                        </ProtectedRoute>
                    }
                />

                {/* ===== TRANSACTIONS ===== */}
                <Route
                    path="/transactions-management"
                    element={
                        <ProtectedRoute permission={PERMISSIONS.VIEW_TRANSACTIONS}>
                            <AllTransactions />
                        </ProtectedRoute>
                    }
                />

                {/* ===== LOANS ===== */}
                <Route
                    path="/loans-management"
                    element={
                        <ProtectedRoute permission={PERMISSIONS.VIEW_LOANS}>
                            <AllLoans />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/loan-settings"
                    element={
                        <ProtectedRoute permission={PERMISSIONS.VIEW_LOAN_SETTINGS}>
                            <LoanSettings />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/model-results"
                    element={
                        <ProtectedRoute permission={PERMISSIONS.VIEW_APPROVED_REJECTED_LOANS}>
                            <ModelResults />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/transactions-model-results"
                    element={
                        <ProtectedRoute permission={PERMISSIONS.VIEW_APPROVED_REJECTED_TRANSACTIONS}>
                            <TransactionsModelResult />
                        </ProtectedRoute>
                    }
                />

                {/* ===== EXCHANGES ===== */}
                <Route
                    path="/exchanges-management"
                    element={
                        <ProtectedRoute permission={PERMISSIONS.VIEW_EXCHANGES}>
                            <AllExchanges />
                        </ProtectedRoute>
                    }
                />

                {/* ===== FORBIDDEN ===== */}
                <Route path="/403" element={<h1 className=" text-danger! text-center mt-5 text-xlarge!">403 – Access Denied</h1>} />
            </Route>

            {/* Not found */}
            <Route path="/*" element={<h1 className="text-danger! text-center mt-5 text-xlarge!">404 – Not Found</h1>} />
        </Routes>
    );
}

export default Router;
