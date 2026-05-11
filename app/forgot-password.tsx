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
  Alert
} from "react-native";
import { useRouter } from "expo-router";
import { Mail, ArrowLeft, ShieldCheck } from "lucide-react-native";
import { ScreenContainer } from "@/components/screen-container";
import { Image } from "expo-image";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleResetPassword = async () => {
    if (!email || !email.includes("@")) {
      Alert.alert("Error", "Please enter a valid email address.");
      return;
    }

    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      setIsSent(true);
    }, 1500);
  };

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
                {isSent ? "Check your email" : "Reset password"}
              </Text>
              <Text className="mt-3 text-lg text-[#6f68a8] text-center">
                {isSent 
                  ? `We've sent a password reset link to ${email}`
                  : "Enter your email and we'll send you a link to reset your password."}
              </Text>
            </View>

            {!isSent ? (
              <View className="space-y-6">
                <View className="mb-6">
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

                <TouchableOpacity 
                  onPress={handleResetPassword}
                  disabled={isLoading}
                  className={`w-full rounded-xl py-5 items-center shadow-lg shadow-purple-200 ${isLoading ? 'bg-purple-400' : 'bg-purple-700'}`}
                >
                  {isLoading ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <Text className="text-lg font-bold text-white">Send reset link</Text>
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity 
                onPress={() => router.back()}
                className="w-full rounded-xl py-5 items-center bg-purple-700 shadow-lg shadow-purple-200"
              >
                <Text className="text-lg font-bold text-white">Back to login</Text>
              </TouchableOpacity>
            )}

            {/* Security */}
            <View className="mt-10 flex flex-row items-center justify-center gap-4">
              <ShieldCheck size={40} color="#9333ea" />
              <Text className="text-[#6f68a8] text-sm leading-5">
                Secure password recovery{"\n"}via encrypted links.
              </Text>
            </View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}
