import { FlatList, Text, TextInput, TouchableOpacity, View } from "react-native";
import { User, MapPin, Calendar, Heart, ShieldCheck, Briefcase, Clock, Sparkles, Smile, Camera } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import { useMemo } from "react";
import * as Auth from "@/lib/_core/auth";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";
import {
  ageRangeOptions,
  availabilityOptions,
  backgroundOptions,
  distanceOptions,
  goalOptions,
  interestOptions,
  meetupComfortOptions,
  meetupVibeOptions,
  type AgeRange,
  type MeetupComfort,
} from "@/lib/circletrust-demo";
import { useCircleTrust } from "@/lib/circletrust-state";

function Section({ title, body, children }: { title: string; body?: string; children: React.ReactNode }) {
  return (
    <View className="rounded-[32px] bg-surface p-6 border border-white/5 gap-4 shadow-2xl">
      <View>
        <Text className="text-h2 text-foreground">{title}</Text>
        {body ? <Text className="mt-1 text-body text-muted">{body}</Text> : null}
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
      className={`rounded-full px-5 py-3 border ${selected ? "bg-primary border-primary shadow-lg shadow-primary/20" : "bg-cardSecondary/40 border-white/5"}`}
    >
      <Text className={`text-sm font-semibold ${selected ? "text-white" : "text-muted"}`}>{label}</Text>
    </TouchableOpacity>
  );
}

function MultiSelect({ title, options, selected, onToggle }: { title: string; options: string[]; selected: string[]; onToggle: (value: string) => void }) {
  return (
    <View className="gap-2">
      <Text className="text-body font-bold text-foreground">{title}</Text>
      <View className="flex-row flex-wrap gap-2">
        {options.map((option) => (
          <OptionChip key={option} label={option} selected={selected.includes(option)} onPress={() => onToggle(option)} />
        ))}
      </View>
    </View>
  );
}

function ProfileSummary({ profile, preferences, verificationStatus, onPickImage }: { profile: any; preferences: any; verificationStatus: string; onPickImage: () => void }) {
  const displayBackground = useMemo(() => {
    let parts = [...preferences.backgrounds.filter((b: string) => b !== "Other")];
    if (preferences.backgrounds.includes("Other") && preferences.customBackground) {
      parts.push(preferences.customBackground);
    }
    return parts.length > 0 ? parts.join(", ") : "Broad";
  }, [preferences]);

  return (
    <View className="rounded-[40px] bg-cardSecondary p-7 border border-white/5 gap-8 shadow-3xl">
      <View className="flex-row items-center gap-5">
        <TouchableOpacity 
          onPress={onPickImage}
          activeOpacity={0.8}
          className="w-24 h-24 rounded-full bg-primary/10 items-center justify-center border-2 border-primary/30 shadow-xl shadow-primary/10 overflow-hidden"
        >
          {profile.avatar ? (
            <Image source={profile.avatar} className="w-full h-full" />
          ) : (
            <User size={48} color="#8B5CF6" />
          )}
          <View className="absolute inset-0 bg-black/20 items-center justify-center opacity-0 hover:opacity-100">
            <Camera size={24} color="white" />
          </View>
          {verificationStatus === "Verified" && (
            <View className="absolute bottom-0 right-0 bg-primary rounded-full p-1.5 border-2 border-[#0B0714]">
              <ShieldCheck size={18} color="white" />
            </View>
          )}
        </TouchableOpacity>
        <View className="flex-1">
          <View className="flex-row items-center gap-2">
            <Text className="text-h1 text-white">{profile.firstName || "Member"}</Text>
            {profile.gender ? (
              <View className="bg-primary/10 px-2.5 py-1 rounded-lg border border-primary/20">
                <Text className="text-primary text-[10px] font-bold uppercase tracking-wider">{profile.gender}</Text>
              </View>
            ) : null}
          </View>
          <View className="flex-row items-center gap-1.5 mt-2">
            <ShieldCheck size={16} color="#8B5CF6" />
            <Text className="text-sm font-bold text-primary tracking-wide">
              {verificationStatus}
            </Text>
          </View>
        </View>
      </View>

      <View className="flex-row flex-wrap gap-4">
        <View className="flex-1 min-w-[140px] bg-white/[0.02] rounded-3xl p-5 border border-white/[0.05] flex-row items-center gap-4">
          <View className="p-2.5 bg-primary/10 rounded-xl">
            <Briefcase size={20} color="#8B5CF6" />
          </View>
          <View className="flex-1">
            <Text className="text-[10px] text-textMuted uppercase font-bold tracking-widest">Background</Text>
            <Text className="text-white font-semibold text-xs mt-0.5" numberOfLines={1}>
              {displayBackground}
            </Text>
          </View>
        </View>
        <View className="flex-1 min-w-[140px] bg-white/[0.02] rounded-3xl p-5 border border-white/[0.05] flex-row items-center gap-4">
          <View className="p-2.5 bg-primary/10 rounded-xl">
            <MapPin size={20} color="#8B5CF6" />
          </View>
          <View className="flex-1">
            <Text className="text-[10px] text-textMuted uppercase font-bold tracking-widest">Location</Text>
            <Text className="text-white font-semibold text-xs mt-0.5" numberOfLines={1}>
              {profile.city || "Nearby"}
            </Text>
          </View>
        </View>
      </View>

      {preferences.interests.length > 0 && (
        <View className="bg-white/[0.02] rounded-3xl p-6 border border-white/[0.05] gap-4">
          <View className="flex-row items-center gap-3">
            <Heart size={18} color="#8B5CF6" />
            <Text className="text-[10px] text-textMuted uppercase font-bold tracking-widest">What I enjoy</Text>
          </View>
          <View className="flex-row flex-wrap gap-2.5">
            {preferences.interests.slice(0, 6).map((interest: string) => (
              <View key={interest} className="bg-primary/10 px-4 py-1.5 rounded-full border border-primary/20">
                <Text className="text-primary text-[10px] font-bold tracking-wide">{interest}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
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
  const { logout, user } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace("/landing");
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      updateProfile({ avatar: result.assets[0].uri });
    }
  };

  const rows = [
    {
      id: "summary",
      content: <ProfileSummary profile={profile} preferences={preferences} verificationStatus={verificationStatus} onPickImage={pickImage} />,
    },
    {
      id: "basic-profile",
      content: (
        <Section title="Basic Profile">
          <View className="gap-5">
            <View className="flex-row items-center gap-4 bg-white/[0.02] p-4 rounded-2xl border border-white/5">
              <View className="h-16 w-16 rounded-full overflow-hidden bg-primary/10 border border-primary/20">
                {profile.avatar ? (
                  <Image source={profile.avatar} className="w-full h-full" />
                ) : (
                  <View className="items-center justify-center flex-1">
                    <User size={30} color="#8B5CF6" />
                  </View>
                )}
              </View>
              <View className="flex-1">
                <Text className="text-body text-white font-bold">Profile Photo</Text>
                <Text className="text-textMuted text-[11px] mt-0.5">Visible to your circle members</Text>
              </View>
              <TouchableOpacity 
                onPress={pickImage}
                className="bg-primary/10 px-4 py-2.5 rounded-xl border border-primary/20"
              >
                <Text className="text-primary font-bold text-xs uppercase tracking-widest">Change</Text>
              </TouchableOpacity>
            </View>

            <View className="gap-3">
            <View className="gap-2">
              <Text className="text-body font-bold text-foreground">First name</Text>
              <TextInput
                value={profile.firstName}
                onChangeText={(firstName) => updateProfile({ firstName })}
                placeholder="First name"
                placeholderTextColor="#7A7770"
                className="rounded-2xl bg-background border border-border px-4 py-3 text-base text-foreground"
              />
            </View>
            <View className="gap-2">
              <Text className="text-body font-bold text-foreground">City</Text>
              <TextInput
                value={profile.city}
                onChangeText={(city) => updateProfile({ city })}
                placeholder="City"
                placeholderTextColor="#7A7770"
                className="rounded-2xl bg-background border border-border px-4 py-3 text-body text-foreground"
              />
              <Text className="text-[11px] text-muted leading-4">Your city helps match you with nearby circles. Your exact location is never shown.</Text>
            </View>
            <View className="gap-2">
              <Text className="text-body font-bold text-foreground">Short intro</Text>
              <TextInput
                value={profile.bio}
                onChangeText={(bio) => updateProfile({ bio })}
                placeholder="A quick sentence about yourself..."
                placeholderTextColor="#7A7770"
                multiline
                className="min-h-20 rounded-2xl bg-background border border-border px-4 py-3 text-body text-foreground"
              />
            </View>
            <View className="gap-2">
              <Text className="text-body font-bold text-foreground">Gender (optional)</Text>
              <View className="flex-row bg-background border border-border rounded-2xl p-1">
                {["Male", "Female"].map((opt) => (
                  <TouchableOpacity
                    key={opt}
                    onPress={() => updateProfile({ gender: opt === profile.gender ? "" : opt })}
                    className={`flex-1 py-3 rounded-xl items-center ${
                      profile.gender === opt ? "bg-primary" : ""
                    }`}
                  >
                    <Text className={`font-semibold ${profile.gender === opt ? "text-background" : "text-muted"}`}>{opt}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </View>
      </Section>
      ),
    },
    {
      id: "background",
      content: (
        <Section title="Your background" body="Choose the areas that best match your day-to-day world.">
          <View className="gap-4">
            <MultiSelect 
              title="Select backgrounds" 
              options={backgroundOptions} 
              selected={preferences.backgrounds} 
              onToggle={(value) => togglePreferenceItem("backgrounds", value)} 
            />
            {preferences.backgrounds.includes("Other") && (
              <View className="gap-2">
                <Text className="text-sm font-bold text-foreground">Add your background</Text>
                <TextInput
                  value={preferences.customBackground}
                  onChangeText={(customBackground) => updatePreferences({ customBackground })}
                  placeholder="e.g. Fashion, Media, Film..."
                  placeholderTextColor="#7A7770"
                  className="rounded-2xl bg-background border border-border px-4 py-3 text-base text-foreground"
                />
              </View>
            )}
          </View>
        </Section>
      ),
    },
    {
      id: "enjoy-and-vibe",
      content: (
        <Section title="Enjoyment & Vibes" body="Choose activities and vibes you’d genuinely enjoy doing with others.">
          <View className="gap-5">
            <MultiSelect title="What you enjoy" options={interestOptions} selected={preferences.interests} onToggle={(value) => togglePreferenceItem("interests", value)} />
            <MultiSelect title="Preferred meetup vibe" options={meetupVibeOptions} selected={preferences.meetupVibes} onToggle={(value) => togglePreferenceItem("meetupVibes", value)} />
          </View>
        </Section>
      ),
    },
    {
      id: "goals-and-availability",
      content: (
        <Section title="Goals & Availability" body="What are you hoping to build, and when are you most likely to meet up?">
          <View className="gap-5">
            <MultiSelect title="Circle goals" options={goalOptions} selected={preferences.goals} onToggle={(value) => togglePreferenceItem("goals", value)} />
            <MultiSelect title="Availability" options={availabilityOptions} selected={preferences.availability} onToggle={(value) => togglePreferenceItem("availability", value)} />
          </View>
        </Section>
      ),
    },
    {
      id: "circle-preferences",
      content: (
        <Section title="Circle preferences" body="Fine-tune how your circle is formed and how you prefer your first meetup.">
          <View className="gap-5">
            <View className="gap-2">
              <Text className="text-base font-bold text-foreground">Distance comfort</Text>
              <View className="flex-row flex-wrap gap-2">
                {distanceOptions.map((option) => (
                  <OptionChip key={option} label={option} selected={preferences.distanceRange === option} onPress={() => updatePreferences({ distanceRange: option })} />
                ))}
              </View>
              <Text className="text-xs text-muted">You control how far your circle can expand.</Text>
            </View>
            <View className="gap-2">
              <Text className="text-base font-bold text-foreground">First meetup comfort</Text>
              <View className="flex-row flex-wrap gap-2">
                {meetupComfortOptions.map((option) => (
                  <OptionChip key={option} label={option} selected={preferences.meetupComfort === option} onPress={() => updatePreferences({ meetupComfort: option as MeetupComfort })} />
                ))}
              </View>
              <Text className="text-xs text-muted">Your comfort preferences help create safer and more natural first meetups.</Text>
            </View>
          </View>
        </Section>
      ),
    },
    {
      id: "account",
      content: (
        <Section title="Account and status">
          <View className="gap-3">
            <View className="flex-row justify-between gap-4">
              <Text className="flex-1 text-muted">Verification</Text>
              <Text className="font-bold text-foreground">{verificationStatus}</Text>
            </View>
            <View className="flex-row justify-between gap-4">
              <Text className="flex-1 text-muted">Active circle</Text>
              <Text className="font-bold text-foreground">{capacityPolicy.currentCircleName}</Text>
            </View>
            <Text className="text-sm leading-5 text-muted">{circlePlacementMessage}</Text>
            
            <View className="flex-row gap-3 mt-2">
              <TouchableOpacity className="flex-1 rounded-2xl bg-primary px-4 py-4" activeOpacity={0.82} onPress={saveProfile}>
                <Text className="text-center font-bold text-background">Save profile</Text>
              </TouchableOpacity>
              <TouchableOpacity className="flex-1 rounded-2xl bg-background px-4 py-4 border border-border" activeOpacity={0.82} onPress={resetPreviewState}>
                <Text className="text-center font-bold text-foreground">Reset</Text>
              </TouchableOpacity>
            </View>
            <Text className="text-xs leading-4 text-muted text-center mt-1">{lastSavedMessage}</Text>
            {user?.role === "admin" && (
              <TouchableOpacity
                className="mt-3 rounded-2xl bg-purple-600/20 px-4 py-4 border border-purple-500/30 flex-row items-center justify-center gap-2"
                activeOpacity={0.82}
                onPress={() => router.push("/admin")}
              >
                <Sparkles size={18} color="#A78BFA" />
                <Text className="text-center font-bold text-purple-300">Admin Panel</Text>
              </TouchableOpacity>
            )}
          </View>
        </Section>
      ),
    },
    {
      id: "logout",
      content: (
        <TouchableOpacity 
          className="mt-4 rounded-2xl bg-red-500/10 px-4 py-4 border border-red-500/20" 
          activeOpacity={0.82} 
          onPress={handleLogout}
        >
          <Text className="text-center font-bold text-red-500">Log Out</Text>
        </TouchableOpacity>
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
              Tell us what you enjoy doing and how you prefer to meet. We’ll use this to build a small circle that feels natural.
            </Text>
          </View>
        }
        renderItem={({ item }) => item.content}
      />
    </ScreenContainer>
  );
}
