import { useAuth } from "../../context/AuthContext";

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  if (user?.data?.role !== "admin") {
    return <Navigate to="/listings" />;
  }

  return children;
};
