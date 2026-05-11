import { Redirect } from "expo-router";
import { useAuth } from "@/hooks/use-auth";

export default function Index() {
  const { user, loading } = useAuth();
  
  if (loading) return null;
  
  if (user) {
    return <Redirect href="/(tabs)/profile" />;
  }
  
  return <Redirect href="/landing" />;
}
