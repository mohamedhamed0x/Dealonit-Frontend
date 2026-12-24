import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getPostLoginDestination } from "../utils/authRedirect";

/**
 * Redirect owner for the /login route. Login only updates the auth context;
 * once the session and user profile are loaded, this guard performs the single
 * authenticated redirect (customer -> "/", admin -> "/admin").
 */
const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const redirectingRef = useRef(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      redirectingRef.current = false;
      return;
    }
    if (redirectingRef.current) return;
    redirectingRef.current = true;
    navigate(getPostLoginDestination(user), { replace: true });
  }, [loading, navigate, user]);

  if (loading || user) return null;
  return children;
};

export default GuestRoute;
