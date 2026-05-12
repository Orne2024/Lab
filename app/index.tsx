import { Redirect } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";

export default function Index() {
  const { user, loading } = useAuth();
  
  useEffect(() => {
    console.log("[IndexRoute] Auth State:", { hasUser: !!user, loading });
  }, [user, loading]);

  if (loading) return null;
  
  console.log("[IndexRoute] Always redirecting to landing as entry point...");
  return <Redirect href="/landing" />;
}
