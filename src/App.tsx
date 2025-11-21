import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AppLayout } from "./components/layout/AppLayout";
import { RoleGuard } from "./guards/RoleGuard";
import { Login } from "./pages/auth/Login";
import { Register } from "./pages/auth/Register";
import { Dashboard } from "./pages/Dashboard";
import { Customers } from "./pages/Customers";
import { Reports } from "./pages/Reports";

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/*"
              element={
                <RoleGuard allowedRoles={["admin", "teller", "customer"]}>
                  <AppLayout>
                    <Routes>
                      <Route
                        path="/"
                        element={<Navigate to="/dashboard" replace />}
                      />
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route
                        path="/customers"
                        element={
                          <RoleGuard allowedRoles={["admin", "teller"]}>
                            <Customers />
                          </RoleGuard>
                        }
                      />
                      <Route path="/reports" element={<Reports />} />
                      {/* Placeholder routes for other pages */}
                      <Route
                        path="/loans"
                        element={
                          <div className="text-center py-8">
                            Loans page - Coming soon
                          </div>
                        }
                      />
                      <Route
                        path="/savings"
                        element={
                          <div className="text-center py-8">
                            Savings page - Coming soon
                          </div>
                        }
                      />
                      <Route
                        path="/holiday-savings"
                        element={
                          <div className="text-center py-8">
                            Holiday Savings page - Coming soon
                          </div>
                        }
                      />
                      <Route
                        path="/settings"
                        element={
                          <div className="text-center py-8">
                            Settings page - Coming soon
                          </div>
                        }
                      />
                    </Routes>
                  </AppLayout>
                </RoleGuard>
              }
            />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
