import React from "react";
import { ScrollView, Text, View, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { ScreenContainer } from "@/components/screen-container";

export default function TermsPage() {
  const router = useRouter();

  const Section = ({ num, title, children }: { num: string; title: string; children: React.ReactNode }) => (
    <View className="mb-10">
      <Text className="text-xl font-bold text-slate-900 mb-4">{num}. {title}</Text>
      {children}
      <View className="h-[1px] bg-slate-100 w-full mt-8" />
    </View>
  );

  return (
    <ScreenContainer className="bg-white">
      <View className="flex-row items-center px-6 py-4 border-b border-slate-100">
        <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-2">
          <ChevronLeft size={24} color="#0f172a" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-slate-900 ml-2">Terms and Conditions</Text>
      </View>

      <ScrollView className="flex-1 px-6 pt-8 pb-12">
        <Text className="text-3xl font-extrabold text-slate-950 mb-4">Terms and Conditions</Text>
        <Text className="text-slate-500 mb-10">Last updated: May 2026</Text>

        <Section num="1" title="Age Requirement">
          <Text className="text-base font-bold text-slate-800 mb-2">You must be 21 or older</Text>
          <Text className="text-slate-600 leading-6 mb-4">CircleTrust is intended only for adults 21 years of age or older.</Text>
          <Text className="text-slate-600 leading-6 mb-2">By using the platform, you confirm that:</Text>
          <Text className="text-slate-600 leading-6">• you are at least 21 years old</Text>
          <Text className="text-slate-600 leading-6">• the information you provide is accurate</Text>
          <Text className="text-slate-600 leading-6 mt-4 italic">Accounts found violating this requirement may be removed.</Text>
        </Section>

        <Section num="2" title="Community Purpose">
          <Text className="text-slate-600 leading-6 mb-2">CircleTrust is designed for:</Text>
          <View className="mb-4">
            <Text className="text-slate-600 leading-6">• friendship</Text>
            <Text className="text-slate-600 leading-6">• local circles</Text>
            <Text className="text-slate-600 leading-6">• community building</Text>
            <Text className="text-slate-600 leading-6">• low-pressure social interaction</Text>
          </View>
          <Text className="text-slate-600 leading-6 mb-2 font-bold">The platform is not intended for:</Text>
          <View>
            <Text className="text-slate-600 leading-6">• harassment</Text>
            <Text className="text-slate-600 leading-6">• illegal activity</Text>
            <Text className="text-slate-600 leading-6">• hate speech</Text>
            <Text className="text-slate-600 leading-6">• dangerous behavior</Text>
            <Text className="text-slate-600 leading-6">• exploitation</Text>
            <Text className="text-slate-600 leading-6">• impersonation</Text>
          </View>
        </Section>

        <Section num="3" title="Meetup Responsibility">
          <Text className="text-slate-600 leading-6 mb-4 font-bold">Users are responsible for their own decisions regarding in-person meetups.</Text>
          <Text className="text-slate-600 leading-6 mb-2 italic">CircleTrust encourages:</Text>
          <View className="mb-4">
            <Text className="text-slate-600 leading-6">• public meetups</Text>
            <Text className="text-slate-600 leading-6">• safe environments</Text>
            <Text className="text-slate-600 leading-6">• respectful behavior</Text>
          </View>
          <Text className="text-slate-600 leading-6 mb-2 italic">Users should:</Text>
          <View className="mb-4">
            <Text className="text-slate-600 leading-6">• use judgment</Text>
            <Text className="text-slate-600 leading-6">• prioritize safety</Text>
            <Text className="text-slate-600 leading-6">• avoid unsafe situations</Text>
          </View>
          <Text className="text-slate-800 leading-6 font-bold">CircleTrust does not guarantee the behavior of users outside the platform.</Text>
        </Section>

        <Section num="4" title="User Conduct">
          <Text className="text-slate-600 leading-6 mb-2">Users agree not to:</Text>
          <View className="mb-4">
            <Text className="text-slate-600 leading-6">• harass others</Text>
            <Text className="text-slate-600 leading-6">• threaten others</Text>
            <Text className="text-slate-600 leading-6">• discriminate</Text>
            <Text className="text-slate-600 leading-6">• spam</Text>
            <Text className="text-slate-600 leading-6">• impersonate others</Text>
            <Text className="text-slate-600 leading-6">• share harmful or illegal content</Text>
            <Text className="text-slate-600 leading-6">• misuse the platform</Text>
          </View>
          <Text className="text-slate-600 leading-6 mb-2 italic">Violation may result in:</Text>
          <View>
            <Text className="text-slate-600 leading-6">• warnings</Text>
            <Text className="text-slate-600 leading-6">• suspension</Text>
            <Text className="text-slate-600 leading-6">• permanent removal</Text>
          </View>
        </Section>

        <Section num="5" title="Privacy & Location">
          <Text className="text-slate-600 leading-6 mb-4">CircleTrust does not publicly display exact user locations.</Text>
          <Text className="text-slate-600 leading-6 mb-4">Approximate distance ranges may be used for matching purposes.</Text>
          <Text className="text-slate-600 leading-6">Users are responsible for what they choose to share with others.</Text>
        </Section>

        <Section num="6" title="Account Removal">
          <Text className="text-slate-600 leading-6 mb-2">CircleTrust may remove accounts that:</Text>
          <View>
            <Text className="text-slate-600 leading-6">• violate community rules</Text>
            <Text className="text-slate-600 leading-6">• create unsafe experiences</Text>
            <Text className="text-slate-600 leading-6">• misuse the platform</Text>
            <Text className="text-slate-600 leading-6">• provide false information</Text>
          </View>
        </Section>

        <Section num="7" title="Sister Circles & Events">
          <Text className="text-slate-600 leading-6 mb-4 italic">Participation in sister-circle events, game nights, meetups, and community gatherings is optional.</Text>
          <Text className="text-slate-600 leading-6">Users choose whether or not to participate.</Text>
        </Section>

        <Section num="8" title="Platform Changes">
          <Text className="text-slate-600 leading-6 mb-2 italic">CircleTrust may:</Text>
          <View>
            <Text className="text-slate-600 leading-6">• update features</Text>
            <Text className="text-slate-600 leading-6">• modify matching systems</Text>
            <Text className="text-slate-600 leading-6">• change event structures</Text>
            <Text className="text-slate-600 leading-6">• improve safety systems</Text>
          </View>
          <Text className="text-slate-600 leading-6 mt-4">without prior notice.</Text>
        </Section>

        <Section num="9" title="Limitation of Liability">
          <Text className="text-slate-600 leading-6 mb-4">CircleTrust provides a platform for community connection but is not responsible for:</Text>
          <View className="mb-4">
            <Text className="text-slate-600 leading-6">• user behavior</Text>
            <Text className="text-slate-600 leading-6">• offline interactions</Text>
            <Text className="text-slate-600 leading-6">• personal disputes</Text>
            <Text className="text-slate-600 leading-6">• meetup outcomes</Text>
          </View>
          <Text className="text-slate-800 leading-6 font-bold">Users participate at their own discretion.</Text>
        </Section>

        <View className="mb-20" />
      </ScrollView>
    </ScreenContainer>
  );
}
