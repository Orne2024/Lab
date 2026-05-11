import React from "react";
import { ScrollView, Text, View, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { ScreenContainer } from "@/components/screen-container";

export default function PrivacyPage() {
  const router = useRouter();

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <View className="mb-10">
      <Text className="text-xl font-bold text-slate-900 mb-4">{title}</Text>
      {children}
    </View>
  );

  return (
    <ScreenContainer className="bg-white">
      <View className="flex-row items-center px-6 py-4 border-b border-slate-100">
        <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-2">
          <ChevronLeft size={24} color="#0f172a" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-slate-900 ml-2">Privacy Policy</Text>
      </View>

      <ScrollView className="flex-1 px-6 pt-8 pb-12">
        <Text className="text-3xl font-extrabold text-slate-950 mb-4">Privacy Policy</Text>
        <Text className="text-slate-500 mb-8">Last updated: May 2026</Text>

        <Text className="text-slate-600 leading-6 mb-10">
          CircleTrust is designed to help adults form small trusted local circles through shared activities, meetup preferences, and real-life social connection. Your privacy and safety are important to us. By using CircleTrust, you agree to the practices described in this Privacy Policy.
        </Text>

        <Section title="1. Information We Collect">
          <Text className="text-slate-600 leading-6 mb-2">When you use CircleTrust, we may collect information such as:</Text>
          <View className="mb-4">
            <Text className="text-slate-600 leading-6">• First name</Text>
            <Text className="text-slate-600 leading-6">• City</Text>
            <Text className="text-slate-600 leading-6">• Interests and activities</Text>
            <Text className="text-slate-600 leading-6">• Meetup preferences</Text>
            <Text className="text-slate-600 leading-6">• Availability</Text>
            <Text className="text-slate-600 leading-6">• Background categories</Text>
            <Text className="text-slate-600 leading-6">• Optional gender selection</Text>
            <Text className="text-slate-600 leading-6">• Profile content you choose to provide</Text>
          </View>
          <Text className="text-slate-600 leading-6 mb-2">We may also collect limited technical information such as:</Text>
          <View>
            <Text className="text-slate-600 leading-6">• Device or browser type</Text>
            <Text className="text-slate-600 leading-6">• App usage activity</Text>
            <Text className="text-slate-600 leading-6">• Approximate location for matching purposes</Text>
          </View>
          <Text className="text-slate-800 leading-6 font-bold mt-4">CircleTrust does not publicly display your exact location.</Text>
        </Section>

        <Section title="2. Location Privacy">
          <Text className="text-slate-600 leading-6 mb-4">CircleTrust uses approximate location and city-based matching to help create nearby circles.</Text>
          <Text className="text-slate-600 leading-6 mb-4">Your exact location is never shown publicly to other users.</Text>
          <Text className="text-slate-600 leading-6 mb-2">Members may see general distance ranges such as:</Text>
          <View className="mb-4">
            <Text className="text-slate-600 leading-6">• within 1–3 miles</Text>
            <Text className="text-slate-600 leading-6">• within 3–5 miles</Text>
            <Text className="text-slate-600 leading-6">• within 5–10 miles</Text>
          </View>
          <Text className="text-slate-600 leading-6 mb-2">Location information is used only to:</Text>
          <View>
            <Text className="text-slate-600 leading-6">• help form nearby circles</Text>
            <Text className="text-slate-600 leading-6">• suggest public meetup locations</Text>
            <Text className="text-slate-600 leading-6">• improve local matching</Text>
          </View>
        </Section>

        <Section title="3. How We Use Information">
          <Text className="text-slate-600 leading-6 mb-2">CircleTrust uses information to:</Text>
          <View>
            <Text className="text-slate-600 leading-6">• create compatible circles</Text>
            <Text className="text-slate-600 leading-6">• suggest nearby meetup places</Text>
            <Text className="text-slate-600 leading-6">• improve circle matching</Text>
            <Text className="text-slate-600 leading-6">• improve safety systems</Text>
            <Text className="text-slate-600 leading-6">• reduce spam and abuse</Text>
            <Text className="text-slate-600 leading-6">• improve the overall community experience</Text>
          </View>
          <Text className="text-slate-600 leading-6 mt-4">We aim to collect only the information necessary to support the CircleTrust experience.</Text>
        </Section>

        <Section title="4. Safety & Moderation">
          <Text className="text-slate-600 leading-6 mb-2">Information may be used to:</Text>
          <View>
            <Text className="text-slate-600 leading-6">• investigate reports</Text>
            <Text className="text-slate-600 leading-6">• review harmful behavior</Text>
            <Text className="text-slate-600 leading-6">• block unsafe accounts</Text>
            <Text className="text-slate-600 leading-6">• maintain community safety</Text>
          </View>
          <Text className="text-slate-600 leading-6 mt-4 italic">Users who violate community guidelines may be suspended or removed from the platform.</Text>
        </Section>

        <Section title="5. Sharing of Information">
          <Text className="text-slate-600 leading-6 mb-4">CircleTrust does not sell personal information.</Text>
          <Text className="text-slate-600 leading-6 mb-4">We do not publicly share exact user locations.</Text>
          <Text className="text-slate-600 leading-6 mb-4">Limited profile information may be visible within your circle to help members connect naturally.</Text>
          <Text className="text-slate-600 leading-6 mb-2">CircleTrust may use trusted third-party services for features such as:</Text>
          <View>
            <Text className="text-slate-600 leading-6">• maps</Text>
            <Text className="text-slate-600 leading-6">• location suggestions</Text>
            <Text className="text-slate-600 leading-6">• analytics</Text>
            <Text className="text-slate-600 leading-6">• authentication</Text>
          </View>
        </Section>

        <Section title="6. Meetups & Public Places">
          <Text className="text-slate-600 leading-6 mb-4">CircleTrust may suggest public meetup locations such as coffee shops, parks, bookstores, game cafés, and restaurants.</Text>
          <Text className="text-slate-600 leading-6 mb-4">These suggestions may come from third-party map or location providers.</Text>
          <Text className="text-slate-600 leading-6 mb-4 italic">Participation in meetups is always optional.</Text>
          <Text className="text-slate-800 leading-6 font-bold">Users are responsible for their own decisions regarding offline interactions.</Text>
        </Section>

        <Section title="7. Account Controls">
          <Text className="text-slate-600 leading-6 mb-2">Users may:</Text>
          <View>
            <Text className="text-slate-600 leading-6">• leave circles</Text>
            <Text className="text-slate-600 leading-6">• block other users</Text>
            <Text className="text-slate-600 leading-6">• report users</Text>
            <Text className="text-slate-600 leading-6">• request account deletion</Text>
          </View>
          <Text className="text-slate-600 leading-6 mt-4">Additional account controls may be added as CircleTrust grows.</Text>
        </Section>

        <Section title="8. Age Requirement">
          <Text className="text-slate-600 leading-6 mb-4">CircleTrust is intended only for adults 21 years of age or older.</Text>
          <Text className="text-slate-600 leading-6 mb-2">By using the platform, you confirm that:</Text>
          <View className="mb-4">
            <Text className="text-slate-600 leading-6">• you are at least 21 years old</Text>
            <Text className="text-slate-600 leading-6">• the information you provide is accurate</Text>
          </View>
          <Text className="text-slate-600 leading-6 italic">Accounts violating this requirement may be removed.</Text>
        </Section>

        <Section title="9. Data Protection">
          <Text className="text-slate-600 leading-6 mb-4">CircleTrust uses reasonable security measures to help protect user information.</Text>
          <Text className="text-slate-600 leading-6">While no platform can guarantee complete security, we work to maintain a safe and trusted environment.</Text>
        </Section>

        <Section title="10. Policy Updates">
          <Text className="text-slate-600 leading-6 mb-4">This Privacy Policy may be updated as CircleTrust evolves.</Text>
          <Text className="text-slate-600 leading-6 italic">Continued use of the platform after updates means you accept the revised policy.</Text>
        </Section>

        <Section title="11. Contact">
          <Text className="text-slate-600 leading-6 mb-2">If you have questions about this Privacy Policy, you can contact us at:</Text>
          <Text className="text-slate-900 font-bold">supportcircletrust@gmail.com</Text>
        </Section>

        <View className="mb-20" />
      </ScrollView>
    </ScreenContainer>
  );
}
