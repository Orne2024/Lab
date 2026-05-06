import { FlatList, Text, TextInput, TouchableOpacity, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import {
  ageRangeOptions,
  availabilityOptions,
  distanceOptions,
  goalOptions,
  interestOptions,
  meetupComfortOptions,
  personalityOptions,
  type AgeRange,
  type MeetupComfort,
  type Personality,
} from "@/lib/circletrust-demo";
import { useCircleTrust } from "@/lib/circletrust-state";

function Section({ title, body, children }: { title: string; body?: string; children: React.ReactNode }) {
  return (
    <View className="rounded-3xl bg-surface p-5 border border-border gap-4">
      <View>
        <Text className="text-xl font-bold text-foreground">{title}</Text>
        {body ? <Text className="mt-1 text-sm leading-5 text-muted">{body}</Text> : null}
      </View>
      {children}
    </View>
  );
}

function OptionChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      className={`rounded-full px-4 py-3 border ${selected ? "bg-primary border-primary" : "bg-background border-border"}`}
    >
      <Text className={`text-sm font-semibold ${selected ? "text-background" : "text-foreground"}`}>{label}</Text>
    </TouchableOpacity>
  );
}

function MultiSelect({ title, options, selected, onToggle }: { title: string; options: string[]; selected: string[]; onToggle: (value: string) => void }) {
  return (
    <View className="gap-2">
      <Text className="text-base font-bold text-foreground">{title}</Text>
      <View className="flex-row flex-wrap gap-2">
        {options.map((option) => (
          <OptionChip key={option} label={option} selected={selected.includes(option)} onPress={() => onToggle(option)} />
        ))}
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const {
    profile,
    preferences,
    verificationStatus,
    capacityPolicy,
    premiumPreview,
    verifiedHostPreview,
    circlePlacementMessage,
    lastSavedMessage,
    updateProfile,
    updatePreferences,
    togglePreferenceItem,
    saveProfile,
    resetPreviewState,
    togglePremiumPreview,
    toggleHostPreview,
  } = useCircleTrust();

  const rows = [
    {
      id: "editor",
      content: (
        <Section
          title="Edit profile"
          body="These fields are connected to the rest of the app for testing. Change them here, then check Home and Circle to see the preview update."
        >
          <View className="gap-3">
            <View className="gap-2">
              <Text className="text-sm font-bold text-foreground">First name</Text>
              <TextInput
                value={profile.firstName}
                onChangeText={(firstName) => updateProfile({ firstName })}
                placeholder="First name"
                placeholderTextColor="#7A7770"
                returnKeyType="done"
                className="rounded-2xl bg-background border border-border px-4 py-3 text-base text-foreground"
              />
            </View>
            <View className="gap-2">
              <Text className="text-sm font-bold text-foreground">Pronouns</Text>
              <TextInput
                value={profile.pronouns}
                onChangeText={(pronouns) => updateProfile({ pronouns })}
                placeholder="Optional pronouns"
                placeholderTextColor="#7A7770"
                returnKeyType="done"
                className="rounded-2xl bg-background border border-border px-4 py-3 text-base text-foreground"
              />
            </View>
            <View className="gap-2">
              <Text className="text-sm font-bold text-foreground">General area hint</Text>
              <TextInput
                value={profile.cityHint}
                onChangeText={(cityHint) => updateProfile({ cityHint })}
                placeholder="Example: North side"
                placeholderTextColor="#7A7770"
                returnKeyType="done"
                className="rounded-2xl bg-background border border-border px-4 py-3 text-base text-foreground"
              />
              <Text className="text-xs leading-4 text-muted">Keep this broad. CircleTrust does not show exact addresses or live location.</Text>
            </View>
            <View className="gap-2">
              <Text className="text-sm font-bold text-foreground">Short intro</Text>
              <TextInput
                value={profile.bio}
                onChangeText={(bio) => updateProfile({ bio })}
                placeholder="What kind of circle are you hoping for?"
                placeholderTextColor="#7A7770"
                multiline
                textAlignVertical="top"
                className="min-h-24 rounded-2xl bg-background border border-border px-4 py-3 text-base leading-6 text-foreground"
              />
            </View>
          </View>
        </Section>
      ),
    },
    {
      id: "single-preferences",
      content: (
        <Section
          title="Precise preferences"
          body="Tighten these controls to make matching feel more intentional. This preview updates locally without outside integrations."
        >
          <View className="gap-5">
            <View className="gap-2">
              <Text className="text-base font-bold text-foreground">Preferred age range</Text>
              <View className="flex-row flex-wrap gap-2">
                {ageRangeOptions.map((option) => (
                  <OptionChip key={option} label={option} selected={preferences.ageRange === option} onPress={() => updatePreferences({ ageRange: option as AgeRange })} />
                ))}
              </View>
            </View>
            <View className="gap-2">
              <Text className="text-base font-bold text-foreground">Circle energy</Text>
              <View className="flex-row flex-wrap gap-2">
                {personalityOptions.map((option) => (
                  <OptionChip key={option} label={option} selected={preferences.personality === option} onPress={() => updatePreferences({ personality: option as Personality })} />
                ))}
              </View>
            </View>
            <View className="gap-2">
              <Text className="text-base font-bold text-foreground">Distance comfort</Text>
              <View className="flex-row flex-wrap gap-2">
                {distanceOptions.map((option) => (
                  <OptionChip key={option} label={option} selected={preferences.distanceRange === option} onPress={() => updatePreferences({ distanceRange: option })} />
                ))}
              </View>
            </View>
            <View className="gap-2">
              <Text className="text-base font-bold text-foreground">First meetup comfort</Text>
              <View className="flex-row flex-wrap gap-2">
                {meetupComfortOptions.map((option) => (
                  <OptionChip key={option} label={option} selected={preferences.meetupComfort === option} onPress={() => updatePreferences({ meetupComfort: option as MeetupComfort })} />
                ))}
              </View>
            </View>
          </View>
        </Section>
      ),
    },
    {
      id: "multi-preferences",
      content: (
        <Section title="Match signals" body="Select multiple interests, goals, and availability windows. These are visible in your match summary, not as a public searchable profile.">
          <View className="gap-5">
            <MultiSelect title="Interests" options={interestOptions} selected={preferences.interests} onToggle={(value) => togglePreferenceItem("interests", value)} />
            <MultiSelect title="Goals" options={goalOptions} selected={preferences.goals} onToggle={(value) => togglePreferenceItem("goals", value)} />
            <MultiSelect title="Availability" options={availabilityOptions} selected={preferences.availability} onToggle={(value) => togglePreferenceItem("availability", value)} />
          </View>
        </Section>
      ),
    },
    {
      id: "account",
      content: (
        <Section title="Account and safety" body="The MVP keeps this testable with local state and clear placeholders for production integrations.">
          <View className="gap-3">
            <View className="flex-row justify-between gap-4">
              <Text className="flex-1 text-muted">Verification</Text>
              <Text className="font-bold text-foreground">{verificationStatus}</Text>
            </View>
            <View className="flex-row justify-between gap-4">
              <Text className="flex-1 text-muted">Active circle</Text>
              <Text className="font-bold text-foreground">{capacityPolicy.currentCircleName}</Text>
            </View>
            <View className="flex-row justify-between gap-4">
              <Text className="flex-1 text-muted">Circle capacity</Text>
              <Text className="font-bold text-foreground">{capacityPolicy.currentMemberCount}/{capacityPolicy.defaultTargetSize} closed</Text>
            </View>
            <Text className="text-sm leading-5 text-muted">{circlePlacementMessage}</Text>
            <TouchableOpacity className={`rounded-2xl px-4 py-3 border border-border ${premiumPreview ? "bg-primary" : "bg-background"}`} activeOpacity={0.82} onPress={togglePremiumPreview}>
              <Text className={`text-center font-bold ${premiumPreview ? "text-background" : "text-foreground"}`}>Preview premium priority for next sister circle</Text>
            </TouchableOpacity>
            <TouchableOpacity className={`rounded-2xl px-4 py-3 border border-border ${verifiedHostPreview ? "bg-primary" : "bg-background"}`} activeOpacity={0.82} onPress={toggleHostPreview}>
              <Text className={`text-center font-bold ${verifiedHostPreview ? "text-background" : "text-foreground"}`}>Preview verified host circle creation</Text>
            </TouchableOpacity>
            <Text className="text-xs leading-4 text-muted">{capacityPolicy.premiumRule} {capacityPolicy.hostRule}</Text>
            <Text className="text-sm leading-5 text-muted">{lastSavedMessage}</Text>
            <View className="flex-row gap-3">
              <TouchableOpacity className="flex-1 rounded-2xl bg-primary px-4 py-4" activeOpacity={0.82} onPress={saveProfile}>
                <Text className="text-center font-bold text-background">Save preview</Text>
              </TouchableOpacity>
              <TouchableOpacity className="flex-1 rounded-2xl bg-background px-4 py-4 border border-border" activeOpacity={0.82} onPress={resetPreviewState}>
                <Text className="text-center font-bold text-foreground">Reset</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Section>
      ),
    },
  ];

  return (
    <ScreenContainer className="px-5 pt-2">
      <FlatList
        data={rows}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 28, gap: 14 }}
        ListHeaderComponent={
          <View className="gap-2 pb-2">
            <Text className="text-4xl font-bold leading-[46px] text-foreground">Your circle profile</Text>
            <Text className="text-base leading-6 text-muted">
              Make the profile feel like you and sharpen the preferences that guide CircleTrust matching.
            </Text>
          </View>
        }
        renderItem={({ item }) => item.content}
      />
    </ScreenContainer>
  );
}
