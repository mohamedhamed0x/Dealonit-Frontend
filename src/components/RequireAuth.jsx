import { useAuth } from "../context/AuthContext";
import AuthRequiredModal from "./AuthRequiredModal";

const RequireAuth = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <AuthRequiredModal />;

  return children;
};

export default RequireAuth;
