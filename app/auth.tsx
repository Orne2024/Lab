import React, { useState } from "react";
import { 
  View, 
  Text, 
  TouchableOpacity, 
  TextInput, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ShieldCheck, Mail, Lock, User, Eye, EyeOff, MapPin, Phone, ArrowLeft } from "lucide-react-native";
import { ScreenContainer } from "@/components/screen-container";
import { Image } from "expo-image";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";

export default function AuthScreen() {
  const router = useRouter();
  const { updateUser } = useAuth();
  const params = useLocalSearchParams();
  const [mode, setMode] = useState<"login" | "signup">((params.mode as "login" | "signup") || "login");
  const [showPassword, setShowPassword] = useState(false);
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [city, setCity] = useState("");
  const [error, setError] = useState("");

  const signupMutation = trpc.auth.signup.useMutation({
    onSuccess: (data) => {
      if (data.user?.isFirstLogin) {
        router.replace("/onboarding");
      } else {
        router.replace("/(tabs)");
      }
    },
    onError: (err) => {
      setError(err.message === "Email already registered" ? "This email is already taken" : err.message);
    }
  });

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: (data) => {
      if (data.user?.isFirstLogin) {
        router.replace("/onboarding");
      } else {
        router.replace("/(tabs)");
      }
    },
    onError: (err) => {
      setError(err.message === "Invalid email or password" ? "Incorrect email or password" : err.message);
    }
  });

  const handleAuth = () => {
    setError("");
    if (!email || !password) {
      setError("Please enter your email and password");
      return;
    }
    if (mode === "signup" && (!firstName || !lastName || !city)) {
      setError("Please fill in all fields");
      return;
    }

    if (mode === "login") {
      loginMutation.mutate({ email, password });
    } else {
      signupMutation.mutate({ 
        email, 
        password, 
        name: `${firstName} ${lastName}`.trim(), 
        city 
      });
    }
  };

  const isLoading = signupMutation.isPending || loginMutation.isPending;

  return (
    <ScreenContainer edges={["top", "bottom"]} className="bg-[#f7f2ff]">
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView 
          className="flex-1" 
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 20 }}
        >
          <View className="w-full max-w-[768px] self-center bg-white rounded-[2rem] shadow-2xl shadow-purple-100 p-8 md:p-16">
            
            {/* Back Arrow */}
            <TouchableOpacity 
              onPress={() => router.back()}
              className="absolute top-6 left-6 h-10 w-10 items-center justify-center rounded-full bg-slate-50 shadow-sm"
            >
              <ArrowLeft size={20} color="#10072f" />
            </TouchableOpacity>

            {/* Illustration */}
            <View className="items-center justify-center mb-8">
              <Image 
                source={require("@/assets/images/auth-illustration.png")}
                className="h-56 w-56"
                contentFit="contain"
              />
            </View>

            {/* Header */}
            <View className="items-center mb-10">
              <Text className="text-4xl font-extrabold text-[#10072f] text-center">
                {mode === "signup" ? "Create your account" : "Welcome back"}
              </Text>
              <Text className="mt-3 text-lg text-[#6f68a8] text-center">
                {mode === "signup" 
                  ? "Start building real connections in your city." 
                  : "Continue your journey in your circle."}
              </Text>
            </View>

            {/* Error Message */}
            {error ? (
              <View className="mb-8 rounded-xl bg-red-50 p-4 border border-red-100">
                <Text className="text-sm font-semibold text-red-600 text-center">{error}</Text>
              </View>
            ) : null}

            {/* Form */}
            <View className="space-y-6">
              {mode === "signup" && (
                <View className="flex flex-row gap-4 mb-4">
                  <View className="flex-1">
                    <Text className="mb-3 font-semibold text-[#10072f]">First name</Text>
                    <View className="flex flex-row items-center gap-4 rounded-xl border border-purple-100 bg-white px-5 py-4 shadow-sm">
                      <User size={20} color="#9333ea" />
                      <TextInput 
                        placeholder="First name"
                        value={firstName}
                        onChangeText={setFirstName}
                        className="flex-1 text-[#10072f] font-medium"
                        placeholderTextColor="#7770aa"
                        editable={!isLoading}
                      />
                    </View>
                  </View>
                  <View className="flex-1">
                    <Text className="mb-3 font-semibold text-[#10072f]">Last name</Text>
                    <View className="flex flex-row items-center gap-4 rounded-xl border border-purple-100 bg-white px-5 py-4 shadow-sm">
                      <User size={20} color="#9333ea" />
                      <TextInput 
                        placeholder="Last name"
                        value={lastName}
                        onChangeText={setLastName}
                        className="flex-1 text-[#10072f] font-medium"
                        placeholderTextColor="#7770aa"
                        editable={!isLoading}
                      />
                    </View>
                  </View>
                </View>
              )}

              <View className="mb-4">
                <Text className="mb-3 font-semibold text-[#10072f]">Email</Text>
                <View className="flex flex-row items-center gap-4 rounded-xl border border-purple-100 bg-white px-5 py-4 shadow-sm">
                  <Mail size={20} color="#9333ea" />
                  <TextInput 
                    placeholder="Enter your email"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                    className="flex-1 text-[#10072f] font-medium"
                    placeholderTextColor="#7770aa"
                    editable={!isLoading}
                  />
                </View>
              </View>

              <View className="mb-4">
                <View className="flex flex-row justify-between items-center mb-3">
                  <Text className="font-semibold text-[#10072f]">Password</Text>
                  {mode === "login" && (
                    <TouchableOpacity disabled={isLoading}>
                      <Text className="text-sm font-bold text-purple-700">Forgot password?</Text>
                    </TouchableOpacity>
                  )}
                </View>
                <View className="flex flex-row items-center gap-4 rounded-xl border border-purple-100 bg-white px-5 py-4 shadow-sm">
                  <Lock size={20} color="#9333ea" />
                  <TextInput 
                    placeholder={mode === "signup" ? "Create a password" : "Enter your password"}
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                    className="flex-1 text-[#10072f] font-medium"
                    placeholderTextColor="#7770aa"
                    editable={!isLoading}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} disabled={isLoading}>
                    {showPassword ? <EyeOff size={20} color="#7770aa" /> : <Eye size={20} color="#7770aa" />}
                  </TouchableOpacity>
                </View>
                {mode === "signup" && (
                  <Text className="mt-2 text-sm text-[#6f68a8]">
                    Password must be at least 8 characters.
                  </Text>
                )}
              </View>

              {mode === "signup" && (
                <View className="mb-4">
                  <Text className="mb-3 font-semibold text-[#10072f]">City</Text>
                  <View className="flex flex-row items-center gap-4 rounded-xl border border-purple-100 bg-white px-5 py-4 shadow-sm">
                    <MapPin size={20} color="#9333ea" />
                    <TextInput 
                      placeholder="Enter your city"
                      value={city}
                      onChangeText={setCity}
                      className="flex-1 text-[#10072f] font-medium"
                      placeholderTextColor="#7770aa"
                      editable={!isLoading}
                    />
                  </View>
                </View>
              )}

              <TouchableOpacity 
                onPress={handleAuth}
                disabled={isLoading}
                className={`w-full rounded-xl py-5 items-center shadow-lg shadow-purple-200 mt-4 ${isLoading ? 'bg-purple-400' : 'bg-purple-700'}`}
              >
                {isLoading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-lg font-bold text-white">
                    {mode === "login" ? "Log in" : "Create account"}
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Divider */}
            <View className="my-10 flex flex-row items-center gap-5">
              <View className="h-[1px] flex-1 bg-purple-100" />
              <Text className="text-[#6f68a8] font-medium text-sm">or continue with</Text>
              <View className="h-[1px] flex-1 bg-purple-100" />
            </View>

            {/* Social Login */}
            <View className="space-y-4">
              <SocialButton icon={<Text className="text-xl font-bold text-red-500">G</Text>} label="Continue with Google" />
            
            </View>

            {/* Footer Redirect */}
            <View className="mt-10 flex flex-row justify-center items-center">
              <Text className="text-[#6f68a8] text-base">
                {mode === "login" ? "Don't have an account? " : "Already have an account? "}
              </Text>
              <TouchableOpacity onPress={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }} disabled={isLoading}>
                <Text className="font-bold text-purple-700 text-base">
                  {mode === "login" ? "Sign up" : "Log in"}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Security */}
            <View className="mt-10 flex flex-row items-center justify-center gap-4">
              <ShieldCheck size={40} color="#9333ea" />
              <Text className="text-[#6f68a8] text-sm leading-5">
                Your data is encrypted{"\n"}and never sold.
              </Text>
            </View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

function SocialButton({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <TouchableOpacity className="flex flex-row w-full items-center justify-center gap-4 rounded-xl border border-purple-100 bg-white py-4 shadow-sm mb-3">
      {icon}
      <Text className="font-semibold text-[#5f587a]">{label}</Text>
    </TouchableOpacity>
  );
}
