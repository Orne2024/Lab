import { Redirect } from "expo-router";

export default function Index() {
  // In a real app, check if user is logged in here
  // const { isLoggedIn } = useAuth();
  // if (isLoggedIn) return <Redirect href="/(tabs)" />;
  
  return <Redirect href="/landing" />;
}
