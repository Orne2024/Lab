import React from "react";
import { ScrollView, Text, View, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { ScreenContainer } from "@/components/screen-container";

export default function FAQPage() {
  const router = useRouter();

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <View className="mb-8">
      <Text className="text-xl font-bold text-slate-900 mb-4">{title}</Text>
      {children}
    </View>
  );

  const QAndA = ({ q, a }: { q: string; a: string | React.ReactNode }) => (
    <View className="mb-6">
      <Text className="text-base font-bold text-slate-800 mb-2">{q}</Text>
      {typeof a === "string" ? (
        <Text className="text-slate-600 leading-6">{a}</Text>
      ) : (
        a
      )}
      <View className="h-[1px] bg-slate-100 w-full mt-6" />
    </View>
  );

  return (
    <ScreenContainer className="bg-white">
      <View className="flex-row items-center px-6 py-4 border-b border-slate-100">
        <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-2">
          <ChevronLeft size={24} color="#0f172a" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-slate-900 ml-2">FAQ</Text>
      </View>

      <ScrollView className="flex-1 px-6 pt-8 pb-12">
        <Text className="text-3xl font-extrabold text-slate-950 mb-10 text-center">Frequently Asked Questions</Text>

        <Section title="General">
          <QAndA 
            q="What is CircleTrust?" 
            a="CircleTrust helps people form small trusted local circles based on real-life compatibility like activities, availability, meetup comfort, and shared routines." 
          />
          <QAndA 
            q="Is CircleTrust a dating app?" 
            a="No. CircleTrust is focused on friendship, community, accountability, and real-life social connection through small local circles." 
          />
          <QAndA 
            q="How big are circles?" 
            a="Most circles contain 5–6 people to keep interactions natural and comfortable." 
          />
          <QAndA 
            q="How are circles created?" 
            a={
              <View>
                <Text className="text-slate-600 leading-6 mb-2">Circles are automatically formed based on:</Text>
                <Text className="text-slate-600 leading-6">• city</Text>
                <Text className="text-slate-600 leading-6">• availability</Text>
                <Text className="text-slate-600 leading-6">• meetup vibe</Text>
                <Text className="text-slate-600 leading-6">• interests</Text>
                <Text className="text-slate-600 leading-6">• goals</Text>
                <Text className="text-slate-600 leading-6">• distance comfort</Text>
                <Text className="text-slate-600 leading-6 mt-2">The goal is to create groups that feel natural in real life.</Text>
              </View>
            } 
          />
        </Section>

        <Section title="Safety">
          <QAndA 
            q="Is my exact location shown?" 
            a="No. CircleTrust never shows your exact location to other members." 
          />
          <QAndA 
            q="Are meetups private?" 
            a={
              <View>
                <Text className="text-slate-600 leading-6 mb-2">CircleTrust encourages public meetups first, such as:</Text>
                <Text className="text-slate-600 leading-6">• coffee shops</Text>
                <Text className="text-slate-600 leading-6">• parks</Text>
                <Text className="text-slate-600 leading-6">• bookstores</Text>
                <Text className="text-slate-600 leading-6">• game cafés</Text>
                <Text className="text-slate-600 leading-6">• public events</Text>
              </View>
            } 
          />
          <QAndA 
            q="Can I leave a circle?" 
            a="Yes. You can leave a circle anytime." 
          />
          <QAndA 
            q="Can I block or report someone?" 
            a="Yes. Blocking and reporting tools are available to help maintain safe circles." 
          />
        </Section>

        <Section title="Circle Experience">
          <QAndA 
            q="What happens after I join a circle?" 
            a={
              <View>
                <Text className="text-slate-600 leading-6 mb-2">Your circle gets:</Text>
                <Text className="text-slate-600 leading-6">• a group chat</Text>
                <Text className="text-slate-600 leading-6">• suggested meetup ideas</Text>
                <Text className="text-slate-600 leading-6">• nearby public meetup suggestions</Text>
                <Text className="text-slate-600 leading-6">• optional game night recommendations</Text>
              </View>
            } 
          />
          <QAndA 
            q="What is a Sister Circle?" 
            a={
              <View>
                <Text className="text-slate-600 leading-6 mb-2">After a circle stays active for several months, it can optionally connect with another nearby circle for larger social events like:</Text>
                <Text className="text-slate-600 leading-6">• game nights</Text>
                <Text className="text-slate-600 leading-6">• brunches</Text>
                <Text className="text-slate-600 leading-6">• trivia</Text>
                <Text className="text-slate-600 leading-6">• volunteer activities</Text>
              </View>
            } 
          />
          <QAndA 
            q="Why are circles small?" 
            a={
              <View>
                <Text className="text-slate-600 leading-6 mb-2">Small groups create:</Text>
                <Text className="text-slate-600 leading-6">• stronger familiarity</Text>
                <Text className="text-slate-600 leading-6">• less social pressure</Text>
                <Text className="text-slate-600 leading-6">• more meaningful conversations</Text>
                <Text className="text-slate-600 leading-6">• more consistent interaction</Text>
              </View>
            } 
          />
        </Section>

        <Section title="Game Nights">
          <QAndA 
            q="Why does CircleTrust emphasize game nights?" 
            a="Games help reduce awkwardness and make social interaction feel more natural and low-pressure." 
          />
          <QAndA 
            q="Do I have to attend game nights?" 
            a="No. Game nights are optional suggestions, not requirements." 
          />
        </Section>

        <Section title="Matching">
          <QAndA 
            q="What if there aren’t enough people near me?" 
            a="You may temporarily enter a waiting pool while CircleTrust searches for compatible members nearby." 
          />
          <QAndA 
            q="Do I need the same interests as everyone else?" 
            a={
              <View>
                <Text className="text-slate-600 leading-6 mb-2">Not necessarily. CircleTrust focuses more on:</Text>
                <Text className="text-slate-600 leading-6">• compatibility</Text>
                <Text className="text-slate-600 leading-6">• meetup comfort</Text>
                <Text className="text-slate-600 leading-6">• availability</Text>
                <Text className="text-slate-600 leading-6">• lifestyle rhythm</Text>
                <Text className="text-slate-600 leading-6 mt-2">than identical hobbies.</Text>
              </View>
            } 
          />
        </Section>

        <Section title="Future / Misc">
          <QAndA 
            q="Is CircleTrust free?" 
            a="Early access is currently free while the platform grows." 
          />
          <QAndA 
            q="Can I host events?" 
            a="Future versions of CircleTrust may allow trusted users to host optional community events." 
          />
        </Section>
        
        <View className="mb-20" />
      </ScrollView>
    </ScreenContainer>
  );
}
