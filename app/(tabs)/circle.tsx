import React from "react";
import { useRouter } from "expo-router";
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  StyleSheet
} from "react-native";
import { Image } from "expo-image";
import {
  ArrowLeft,
  Settings,
  Calendar,
  Clock,
  MapPin,
  Users,
  Camera,
  Plus,
  Heart,
  ChevronRight,
  Leaf,
  Lock
} from "lucide-react-native";

import { ScreenContainer } from "@/components/screen-container";
import "./CirclePage.css";

const members = [
  {
    name: "Maya",
    label: "You",
    status: "connected",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=160"
  },
  {
    name: "Jonah",
    label: "Connected",
    status: "connected",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=160"
  },
  {
    name: "Ari",
    label: "Offline",
    status: "offline",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=160"
  },
  {
    name: "Elena",
    label: "Connected",
    status: "connected",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160"
  },
  {
    name: "Noah",
    label: "No status set",
    status: "unknown",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=160"
  }
];

export default function CirclePage() {
  const router = useRouter();

  return (
    <ScreenContainer className="bg-[#09090F]">
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={{ padding: 24, paddingBottom: 100 }}
        className="circle-page"
      >
        {/* Back to Home */}
        <TouchableOpacity 
          onPress={() => router.push("/")}
          className="flex-row items-center mb-7"
        >
          <ArrowLeft size={18} color="#A78BFA" />
          <Text className="ml-2 text-[#A78BFA] text-base font-bold">Back to Home</Text>
        </TouchableOpacity>

        {/* Circle Header */}
        <View className="relative overflow-hidden min-h-[245px] rounded-[24px] border border-white/10 mb-6 bg-[#111118]">
          <Image 
            source="https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=1600" 
            className="absolute inset-0 w-full h-full"
            contentFit="cover"
            style={{ width: "100%", height: "100%" }}
            transition={1000}
          />
          <View className="absolute inset-0 bg-black/40" />
          <View className="circle-hero-overlay" />

          {/* Circle Logo */}
          <View className="circle-logo-wrap absolute left-8 top-12 border-2 border-[#7C5CFF] bg-[#7C5CFF]/15 items-center justify-center">
            <Leaf size={48} color="#A78BFA" />
          </View>

          <View className="pl-[160px] pt-12 pb-8 pr-8 min-h-[245px] justify-end">
            <View className="flex-row items-center gap-3 flex-wrap">
              <Text className="text-[28px] font-bold text-white tracking-tight leading-none">Sunday Growth Circle A</Text>
              <View className="bg-[#7C5CFF]/20 px-3 py-1.5 rounded-full border border-[#A78BFA]/20">
                <Text className="text-[#A78BFA] text-[11px] font-bold uppercase tracking-wider">New Circle</Text>
              </View>
            </View>

            <Text className="text-[#A1A1AA] text-sm mt-3 mb-4">5 members • Boston, MA • Formed May 11, 2025</Text>
            
            <Text className="text-[#F5F5F7] text-base mb-4 leading-6">
              A circle for faith, growth, and meaningful friendships.
            </Text>

            <View className="flex-row justify-between items-end">
              <View className="flex-row flex-wrap gap-2.5 flex-1 mr-4">
                {["Faith", "Growth", "Study", "Coffee", "Community"].map(tag => (
                  <View key={tag} className="bg-white/10 px-3.5 py-2 rounded-full">
                    <Text className="text-[#E7E5F2] text-[12px] font-medium">{tag}</Text>
                  </View>
                ))}
              </View>
              
              <TouchableOpacity className="flex-row items-center bg-white/10 px-4 py-3 rounded-full gap-2">
                <Settings size={16} color="white" />
                <Text className="text-white text-sm font-bold">Circle Settings</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View className="flex-row gap-5 mb-6">
          {/* Upcoming Meetup */}
          <View className="flex-1 bg-[#111118] border border-white/10 rounded-[24px] p-6 shadow-2xl">
            <View className="flex-row items-start gap-3.5 mb-6">
              <View className="h-11 w-11 rounded-full bg-[#7C5CFF]/20 items-center justify-center">
                <Calendar size={20} color="#A78BFA" />
              </View>
              <View>
                <Text className="text-white text-xl font-bold tracking-tight">Upcoming Meetup</Text>
                <Text className="text-[#A1A1AA] text-xs mt-1">Let’s plan our first meetup together!</Text>
              </View>
            </View>

            <View className="bg-white/[0.03] border border-white/10 rounded-[22px] p-5 shadow-inner">
              <View className="flex-row justify-between mb-5">
                <View className="flex-row items-center gap-2">
                  <Calendar size={14} color="#D4D4D8" />
                  <Text className="text-[#D4D4D8] text-sm font-medium">Sat, May 24</Text>
                </View>
                <View className="flex-row items-center gap-2">
                  <Clock size={14} color="#D4D4D8" />
                  <Text className="text-[#D4D4D8] text-sm font-medium">2:00 PM – 4:00 PM</Text>
                </View>
              </View>

              <Text className="text-white text-lg font-bold mb-1">First Circle Meetup</Text>
              <Text className="text-[#A78BFA] text-base font-bold mb-4">Public Coffee Meetup</Text>

              <View className="flex-row items-center gap-2 mb-5">
                <MapPin size={16} color="white" />
                <Text className="text-white text-sm">Trident Booksellers & Café, Boston</Text>
              </View>

              <Text className="text-[#C4B5FD] text-sm mb-6 font-medium">
                Daytime meetup • Low-pressure • Get to know each other
              </Text>

              <View className="flex-row justify-between items-center pt-5 border-t border-white/10">
                <View>
                  <Text className="text-[#A1A1AA] text-xs mb-3">4 going</Text>
                  <View className="flex-row">
                    {members.slice(0, 4).map((m, i) => (
                      <Image 
                        key={m.name} 
                        source={m.avatar} 
                        className="w-10 h-10 rounded-full border-2 border-[#111118]" 
                        style={{ marginLeft: i === 0 ? 0 : -12, width: 40, height: 40 }}
                      />
                    ))}
                  </View>
                </View>
                <TouchableOpacity className="bg-[#7C5CFF] px-8 py-3.5 rounded-full shadow-lg shadow-[#7C5CFF]/20">
                  <Text className="text-white font-bold text-sm">I’ll be there</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Your Circle Members */}
          <View className="flex-1 bg-[#111118] border border-white/10 rounded-[24px] p-6 shadow-2xl">
            <View className="flex-row items-start gap-3.5 mb-6">
              <View className="h-11 w-11 rounded-full bg-[#7C5CFF]/20 items-center justify-center">
                <Users size={20} color="#A78BFA" />
              </View>
              <View>
                <Text className="text-white text-xl font-bold tracking-tight">Your Circle Members</Text>
                <Text className="text-[#A1A1AA] text-xs mt-1">5 members</Text>
              </View>
            </View>

            <View className="mt-2">
              {members.map((member, i) => (
                <View 
                  key={member.name} 
                  className={`flex-row justify-between items-center py-4 ${i !== members.length - 1 ? "border-b border-white/5" : ""}`}
                >
                  <View className="flex-row items-center gap-3.5">
                    <View className="relative">
                      <Image source={member.avatar} className="w-12 h-12 rounded-full" style={{ width: 48, height: 48 }} />
                      <View 
                        className={`absolute w-3.5 h-3.5 right-0 bottom-0.5 rounded-full border-2 border-[#111118] ${
                          member.status === 'connected' ? 'bg-[#22C55E]' : 
                          member.status === 'offline' ? 'bg-[#EF4444]' : 'bg-[#71717A]'
                        }`} 
                      />
                    </View>
                    <Text className="text-white text-lg font-bold">{member.name}</Text>
                  </View>
                  <Text className="text-[#A1A1AA] text-sm font-medium">{member.label}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Circle Moments */}
        <View className="bg-[#111118] border border-white/10 rounded-[24px] p-7 mb-6 shadow-2xl">
          <View className="flex-row justify-between items-start mb-6">
            <View className="flex-row items-start gap-3.5">
              <View className="h-11 w-11 rounded-full bg-[#7C5CFF]/20 items-center justify-center">
                <Camera size={20} color="#A78BFA" />
              </View>
              <View>
                <Text className="text-white text-xl font-bold tracking-tight">Circle Moments</Text>
                <Text className="text-[#A1A1AA] text-sm mt-1">Share memories from your circle</Text>
              </View>
            </View>
            <TouchableOpacity>
              <Text className="text-[#A78BFA] text-sm font-bold">View all</Text>
            </TouchableOpacity>
          </View>

          <View className="flex-row gap-6">
            <TouchableOpacity className="flex-1 min-h-[210px] border border-dashed border-white/20 bg-white/5 rounded-[22px] items-center justify-center p-6 shadow-inner">
              <View className="w-14 h-14 rounded-full bg-[#7C5CFF]/25 items-center justify-center mb-3">
                <Plus size={32} color="#A78BFA" />
              </View>
              <Text className="text-[#A78BFA] text-base font-bold mb-2">Add a Shared Memory</Text>
              <Text className="text-[#A1A1AA] text-sm text-center leading-5 mb-2 px-2">Share a photo or short video from your meetup</Text>
              <Text className="text-[#A1A1AA] text-xs">Only visible to circle members</Text>
            </TouchableOpacity>

            <View className="flex-1 items-center justify-center gap-3 px-6">
              <View className="w-full h-24 rounded-[22px] bg-black/40 overflow-hidden relative mb-2">
                <Image 
                  source="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=700" 
                  className="w-full h-full opacity-30" 
                  contentFit="cover"
                />
                <View className="absolute inset-0 bg-gradient-to-t from-[#09090F] to-transparent" />
              </View>
              <Text className="text-white text-lg font-bold">No memories yet</Text>
              <Text className="text-[#A1A1AA] text-sm text-center leading-5">Add your first memory after your meetup!</Text>
            </View>
          </View>
        </View>

        {/* Sister Circles - Trusted Bridges Section */}
        <View className="bg-[#111118] border border-white/10 rounded-[24px] p-7 shadow-2xl">
          <View className="flex-row justify-between items-start mb-6">
            <View className="flex-row items-start gap-3.5">
              <View className="h-11 w-11 rounded-full bg-[#7C5CFF]/20 items-center justify-center">
                <Heart size={20} color="#A78BFA" />
              </View>
              <View>
                <Text className="text-white text-xl font-bold tracking-tight">Sister Circles</Text>
                <Text className="text-[#A1A1AA] text-sm mt-1">Trusted bridges between mature groups</Text>
              </View>
            </View>
            <TouchableOpacity>
              <Text className="text-[#A78BFA] text-sm font-bold">View all</Text>
            </TouchableOpacity>
          </View>

          <View className="flex-row gap-6 items-center">
            <View className="flex-[1.2] bg-white/[0.03] rounded-[22px] p-7 flex-row items-center gap-7">
              <View className="w-36 h-36 rounded-full bg-gradient-to-tr from-[#1E1B4B] to-[#7C5CFF] items-center justify-center">
                <Text className="text-5xl">👋</Text>
              </View>
              <View className="flex-1">
                <Text className="text-white text-lg font-bold mb-1">Building your circle's foundation</Text>
                <Text className="text-[#A1A1AA] text-sm leading-5 mb-5">
                  Focus on bonding with your group first. Once your circle is consistently active (Month 3+), you'll slowly start seeing memories and shared growth from your sister circles here.
                </Text>
                <TouchableOpacity className="bg-[#7C5CFF]/15 px-5 py-3 rounded-full self-start">
                  <Text className="text-white text-sm font-bold">Learn more about sister circles</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity className="flex-1 bg-white/[0.015] border border-dashed border-white/20 rounded-[22px] p-7 items-center justify-center min-h-[235px] gap-3 text-center">
              <View className="w-12 h-12 rounded-full bg-[#7C5CFF]/25 items-center justify-center">
                <Plus size={28} color="#A78BFA" />
              </View>
              <Text className="text-[#A78BFA] text-base font-bold text-center">Open to Sister Circles</Text>
              <Text className="text-[#A1A1AA] text-[13px] text-center leading-5 px-1">
                When your circle is ready, open a bridge to interact with another trusted group for shared activities.
              </Text>
              <View className="bg-white/5 px-3 py-1.5 rounded-lg mt-2 flex-row items-center gap-2">
                <Lock size={10} color="#D1D5DB" />
                <Text className="text-[#A1A1AA] text-[10px] font-bold uppercase tracking-widest">Unlocks after 3 months</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
