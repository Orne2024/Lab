import React from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Clock, ShieldCheck, ArrowRight, MessageSquare } from "lucide-react-native";
import { ScreenContainer } from "@/components/screen-container";
import { Image } from "expo-image";

export default function PendingValidationScreen() {
  const router = useRouter();

  return (
    <ScreenContainer edges={["top", "bottom"]} className="bg-[#0B0714]">
      <ScrollView 
        className="flex-1" 
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}
      >
        <View className="items-center">
          {/* Status Illustration/Icon */}
          <View className="mb-12 items-center justify-center">
            <View className="h-40 w-40 rounded-full bg-primary/10 items-center justify-center border-2 border-primary/30 shadow-2xl shadow-primary/20">
              <Clock size={80} color="#8B5CF6" />
            </View>
            <View className="absolute bottom-0 right-2 h-14 w-14 rounded-full bg-primary items-center justify-center border-4 border-[#0B0714] shadow-xl">
              <ShieldCheck size={28} color="white" />
            </View>
          </View>

          {/* Text Content */}
          <Text className="text-4xl font-bold text-white text-center mb-4 tracking-tight">
            Review in progress
          </Text>
          
          <Text className="text-lg text-muted text-center mb-12 leading-7 font-medium">
            To ensure the safety of our circles, every profile is manually verified. This usually takes less than 24 hours.
          </Text>

          <View className="w-full bg-surface rounded-[32px] p-8 border border-white/5 mb-12 shadow-2xl">
            <View className="flex-row items-center mb-4">
              <View className="h-10 w-10 rounded-xl bg-primary/10 items-center justify-center mr-4">
                <ShieldCheck size={22} color="#8B5CF6" />
              </View>
              <Text className="text-white font-bold text-lg tracking-tight">Private verification</Text>
            </View>
            <Text className="text-muted text-sm leading-6">
              Your identity documents are used solely for validation and are never shared with other members.
            </Text>
          </View>

          <View className="w-full gap-4">
            <TouchableOpacity 
              onPress={() => router.replace("/(tabs)")}
              className="w-full bg-primary py-5 rounded-[24px] items-center flex-row justify-center shadow-xl shadow-primary/20"
            >
              <Text className="text-white font-bold text-lg mr-3">Go to Home</Text>
              <ArrowRight size={22} color="white" />
            </TouchableOpacity>

            <TouchableOpacity 
              className="w-full py-5 items-center flex-row justify-center rounded-[24px] bg-cardSecondary border border-white/5"
            >
              <MessageSquare size={20} color="#8B839C" className="mr-3" />
              <Text className="text-textMuted font-bold uppercase tracking-widest text-xs">Contact Support</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer info */}
        <View className="mt-16 items-center">
          <Text className="text-textMuted text-xs text-center leading-5 font-medium uppercase tracking-widest">
            You will receive a notification{"\n"}once your profile is validated.
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
