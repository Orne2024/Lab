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
import * as Auth from "@/lib/_core/auth";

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
  const [gender, setGender] = useState<"Male" | "Female" | "">("");
  const [error, setError] = useState("");

  const signupMutation = trpc.auth.signup.useMutation({
    onSuccess: (data) => {
      if (data.user) {
        updateUser(data.user);
        Auth.setSessionToken(data.sessionToken);
      }
      // New users must complete the 4-step onboarding
      router.replace("/onboarding");
    },
    onError: (err) => {
      setError(err.message === "Email already registered" ? "This email is already taken" : err.message);
    }
  });

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: (data) => {
      if (data.user) {
        updateUser(data.user);
        Auth.setSessionToken(data.sessionToken);
      }
      // Returning users go straight to their profile
      router.replace("/(tabs)/profile");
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
    if (mode === "signup" && (!firstName || !lastName || !city || !gender)) {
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
      }, {
        onSuccess: (data) => {
          if (data.user) {
            updateUser({ ...data.user, gender: gender as any });
          }
        }
      });
    }
  };

  const isLoading = signupMutation.isPending || loginMutation.isPending;

  return (
    <ScreenContainer edges={["top", "bottom"]} className="bg-[#0B0714]">
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView 
          className="flex-1" 
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}
        >
          <View className="w-full max-w-[640px] self-center bg-surface rounded-[40px] shadow-3xl border border-white/5 p-8 md:p-12">
            
            {/* Back Arrow */}
            <TouchableOpacity 
              onPress={() => router.back()}
              className="absolute top-8 left-8 h-12 w-12 items-center justify-center rounded-2xl bg-cardSecondary border border-white/5 shadow-xl"
            >
              <ArrowLeft size={24} color="#8B5CF6" />
            </TouchableOpacity>

            {/* Header */}
            <View className="items-center mb-12 mt-16">
              <View className="w-20 h-20 bg-primary/10 rounded-3xl items-center justify-center mb-6 border border-primary/20">
                <ShieldCheck size={40} color="#8B5CF6" />
              </View>
              <Text className="text-4xl font-bold text-white text-center tracking-tight">
                {mode === "signup" ? "Join CircleTrust" : "Welcome back"}
              </Text>
              <Text className="mt-4 text-lg text-muted text-center leading-7 font-medium px-4">
                {mode === "signup" 
                  ? "Build intimate, real-life connections in your city." 
                  : "Your community is waiting for you."}
              </Text>
            </View>

            {/* Error Message */}
            {error ? (
              <View className="mb-8 rounded-2xl bg-red-500/10 p-4 border border-red-500/20">
                <Text className="text-sm font-bold text-red-400 text-center">{error}</Text>
              </View>
            ) : null}

            {/* Form */}
            <View className="gap-6">
              {mode === "signup" && (
                <View className="flex flex-row gap-4">
                  <View className="flex-1">
                    <Text className="text-textMuted text-xs mb-3 ml-1 font-bold uppercase tracking-widest">First name</Text>
                    <View className="flex flex-row items-center bg-white/[0.02] border border-white/5 rounded-2xl px-5 py-5">
                      <User size={20} color="#8B5CF6" className="mr-4" />
                      <TextInput 
                        placeholder="First"
                        value={firstName}
                        onChangeText={setFirstName}
                        className="flex-1 text-white font-medium h-12"
                        placeholderTextColor="#8B839C"
                        editable={!isLoading}
                      />
                    </View>
                  </View>
                  <View className="flex-1">
                    <Text className="text-textMuted text-xs mb-3 ml-1 font-bold uppercase tracking-widest">Last name</Text>
                    <View className="flex flex-row items-center bg-white/[0.02] border border-white/5 rounded-2xl px-5 py-5">
                      <TextInput 
                        placeholder="Last"
                        value={lastName}
                        onChangeText={setLastName}
                        className="flex-1 text-white font-medium h-12"
                        placeholderTextColor="#8B839C"
                        editable={!isLoading}
                      />
                    </View>
                  </View>
                </View>
              )}

              <View>
                <Text className="text-textMuted text-xs mb-3 ml-1 font-bold uppercase tracking-widest">Email address</Text>
                <View className="flex flex-row items-center bg-white/[0.02] border border-white/5 rounded-2xl px-5 py-5">
                  <Mail size={20} color="#8B5CF6" className="mr-4" />
                  <TextInput 
                    placeholder="Enter your email"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                    className="flex-1 text-white font-medium"
                    placeholderTextColor="#8B839C"
                    editable={!isLoading}
                  />
                </View>
              </View>

              <View>
                <View className="flex flex-row justify-between items-center mb-3 ml-1">
                  <Text className="text-textMuted text-xs font-bold uppercase tracking-widest">Password</Text>
                  {mode === "login" && (
                    <TouchableOpacity 
                      disabled={isLoading}
                      onPress={() => router.push("/forgot-password")}
                    >
                      <Text className="text-[10px] font-bold text-primary uppercase tracking-widest">Forgot?</Text>
                    </TouchableOpacity>
                  )}
                </View>
                <View className="flex flex-row items-center bg-white/[0.02] border border-white/5 rounded-2xl px-5 py-5">
                  <Lock size={20} color="#8B5CF6" className="mr-4" />
                  <TextInput 
                    placeholder={mode === "signup" ? "Create a password" : "Enter password"}
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                    className="flex-1 text-white font-medium"
                    placeholderTextColor="#8B839C"
                    editable={!isLoading}
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} disabled={isLoading}>
                    {showPassword ? <EyeOff size={20} color="#8B839C" /> : <Eye size={20} color="#8B839C" />}
                  </TouchableOpacity>
                </View>
              </View>

              {mode === "signup" && (
                <View className="gap-6">
                  <View>
                    <Text className="text-textMuted text-xs mb-3 ml-1 font-bold uppercase tracking-widest">Gender</Text>
                    <View className="flex-row bg-[#1A1523] border border-white/10 rounded-2xl p-1.5">
                      <TouchableOpacity 
                        activeOpacity={0.7}
                        onPress={() => setGender("Female")}
                        className={`flex-1 py-4 rounded-xl items-center justify-center ${gender === "Female" ? "bg-[#8B5CF6]" : "bg-transparent"}`}
                      >
                        <Text className={`font-bold ${gender === "Female" ? "text-white" : "text-[#8B839C]"}`}>Female</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        activeOpacity={0.7}
                        onPress={() => setGender("Male")}
                        className={`flex-1 py-4 rounded-xl items-center justify-center ${gender === "Male" ? "bg-[#8B5CF6]" : "bg-transparent"}`}
                      >
                        <Text className={`font-bold ${gender === "Male" ? "text-white" : "text-[#8B839C]"}`}>Male</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View>
                    <Text className="text-textMuted text-xs mb-3 ml-1 font-bold uppercase tracking-widest">City</Text>
                    <View className="flex flex-row items-center bg-white/[0.02] border border-white/5 rounded-2xl px-5 py-5">
                      <MapPin size={20} color="#8B5CF6" className="mr-4" />
                      <TextInput 
                        placeholder="e.g. New York"
                        value={city}
                        onChangeText={setCity}
                        className="flex-1 text-white font-medium h-12"
                        placeholderTextColor="#8B839C"
                        editable={!isLoading}
                      />
                    </View>
                  </View>
                </View>
              )}

              <TouchableOpacity 
                onPress={handleAuth}
                disabled={isLoading}
                activeOpacity={0.8}
                className="w-full bg-[#8B5CF6] py-5 rounded-[24px] items-center shadow-xl mt-4"
              >
                {isLoading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-lg font-bold text-white">
                    {mode === "login" ? "Sign in" : "Create account"}
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Footer Redirect */}
            <View className="mt-12 flex flex-row justify-center items-center gap-2">
              <Text className="text-muted text-sm font-medium">
                {mode === "login" ? "New to CircleTrust?" : "Already have an account?"}
              </Text>
              <TouchableOpacity onPress={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }} disabled={isLoading}>
                <Text className="font-bold text-primary text-sm uppercase tracking-widest">
                  {mode === "login" ? "Join now" : "Log in"}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Security Notice */}
            <View className="mt-12 pt-8 border-t border-white/5 items-center">
              <Text className="text-textMuted text-[10px] text-center leading-4 font-bold uppercase tracking-[2px]">
                Safe · Private · Verified{"\n"}End-to-end encryption active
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
