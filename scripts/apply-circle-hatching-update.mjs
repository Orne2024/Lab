import { readFileSync, writeFileSync } from "node:fs";

function replaceInFile(path, replacements) {
  let source = readFileSync(path, "utf8");
  for (const [find, replace] of replacements) {
    if (!source.includes(find)) {
      throw new Error(`Pattern not found in ${path}: ${find.slice(0, 90)}`);
    }
    source = source.replace(find, replace);
  }
  writeFileSync(path, source);
}

replaceInFile("theme.config.js", [
  [`const themeColors = {
  primary: { light: '#7C3AED', dark: '#A855F7' },
  background: { light: '#F7F2FF', dark: '#09051A' },
  surface: { light: '#FFFFFF', dark: '#140D2E' },
  foreground: { light: '#120A2F', dark: '#F8F4FF' },
  muted: { light: '#6D6382', dark: '#B9AEE2' },
  border: { light: '#E8DCF8', dark: '#2D1F55' },
  success: { light: '#6842D9', dark: '#C084FC' },
  warning: { light: '#8B5CF6', dark: '#D8B4FE' },
  error: { light: '#B4238B', dark: '#F0ABFC' },
};`, `const themeColors = {
  primary: { light: '#7E35E8', dark: '#9B5CFF' },
  background: { light: '#FFFFFF', dark: '#0D0630' },
  surface: { light: '#F7F2FF', dark: '#160B3D' },
  foreground: { light: '#12072F', dark: '#FFFFFF' },
  muted: { light: '#625977', dark: '#D8CCFF' },
  border: { light: '#E8DDF7', dark: '#2A185A' },
  success: { light: '#6E38D5', dark: '#C7A6FF' },
  warning: { light: '#8B5CF6', dark: '#D8B4FE' },
  error: { light: '#B4238B', dark: '#F0ABFC' },
};`],
]);

replaceInFile("lib/circletrust-state.tsx", [
  [`  lastSavedMessage: string;
  updateProfile: (patch: Partial<EditableCircleProfile>) => void;`, `  lastSavedMessage: string;
  hasCompletedFirstMatch: boolean;
  circleRevealRun: number;
  completeCircleHatching: () => void;
  updateProfile: (patch: Partial<EditableCircleProfile>) => void;`],
  [`  const [lastSavedMessage, setLastSavedMessage] = useState("Profile and preferences are connected locally for this MVP preview.");`, `  const [lastSavedMessage, setLastSavedMessage] = useState("Profile and preferences are connected locally for this MVP preview.");
  const [hasCompletedFirstMatch, setHasCompletedFirstMatch] = useState(false);
  const [circleRevealRun, setCircleRevealRun] = useState(0);`],
  [`  const updateProfile = useCallback((patch: Partial<EditableCircleProfile>) => {`, `  const completeCircleHatching = useCallback(() => {
    setHasCompletedFirstMatch(true);
    setCircleRevealRun((current) => current + 1);
  }, []);

  const updateProfile = useCallback((patch: Partial<EditableCircleProfile>) => {`],
  [`    setLastSavedMessage("Preview profile reset to the default CircleTrust tester.");
  }, []);`, `    setLastSavedMessage("Preview profile reset to the default CircleTrust tester.");
    setHasCompletedFirstMatch(false);
    setCircleRevealRun(0);
  }, []);`],
  [`      lastSavedMessage,
      updateProfile,`, `      lastSavedMessage,
      hasCompletedFirstMatch,
      circleRevealRun,
      completeCircleHatching,
      updateProfile,`],
  [`      circlePlacementMessage,
      lastSavedMessage,`, `      circlePlacementMessage,
      circleRevealRun,
      completeCircleHatching,
      hasCompletedFirstMatch,
      lastSavedMessage,`],
]);

replaceInFile("app/(tabs)/index.tsx", [
  [`import { FlatList, Switch, Text, TouchableOpacity, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";`, `import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Switch, Text, TouchableOpacity, View } from "react-native";

import { CircleHatchingOverlay } from "@/components/circle-hatching-overlay";
import { ScreenContainer } from "@/components/screen-container";`],
  [`export default function HomeScreen() {
  const {`, `export default function HomeScreen() {
  const router = useRouter();
  const [isHatching, setIsHatching] = useState(false);
  const {`],
  [`    lastSavedMessage,
    setAgeConfirmed,`, `    lastSavedMessage,
    hasCompletedFirstMatch,
    completeCircleHatching,
    requestCirclePlacement,
    setAgeConfirmed,`],
  [`  const readinessBody = readyForCircle
    ? "Your profile, safety settings, and private preferences are connected for this preview."
    : "Confirm the basics below so the matching preview can introduce you thoughtfully.";

  return (
    <ScreenContainer className="px-5 pt-2">`, `  const readinessBody = readyForCircle
    ? "Your profile, safety settings, and private preferences are connected for this preview."
    : "Confirm the basics below so the matching preview can introduce you thoughtfully.";

  const startCircleHatching = useCallback(() => {
    requestCirclePlacement();
    setIsHatching(true);
  }, [requestCirclePlacement]);

  const finishCircleHatching = useCallback(() => {
    completeCircleHatching();
    setIsHatching(false);
    router.push("/circle");
  }, [completeCircleHatching, router]);

  return (
    <ScreenContainer className="px-5 pt-2" containerClassName="bg-background">`],
  [`            <View className="gap-4 pb-2">
            <View className="rounded-[32px] bg-primary p-6">
              <Text className="text-sm font-semibold uppercase tracking-[2px] text-background/80">CircleTrust</Text>
              <Text className="mt-3 text-4xl font-bold leading-[46px] text-background">Meet nearby people without putting yourself on display.</Text>
              <Text className="mt-3 text-base leading-6 text-background/85">
                Private local circles for verified adults. CircleTrust forms one small, verified local circle around your preferences. You can test profile edits, tighten your preferences, and see the match preview update without exposing exact location.
              </Text>
              <View className="mt-5 flex-row flex-wrap gap-2">
                <Pill label="21+ only" />
                <Pill label="Verified adults" />
                <Pill label="Small circles of 5–6" />
                <Pill label="No paid override" />
              </View>
            </View>`, `            <View className="gap-4 pb-2">
            <View className="rounded-[32px] bg-background p-6 border border-border">
              <Text className="text-sm font-semibold uppercase tracking-[2px] text-primary">CircleTrust</Text>
              <Text className="mt-3 text-4xl font-bold leading-[46px] text-foreground">Find your circle. <Text className="text-primary">Build real connection.</Text></Text>
              <Text className="mt-3 text-base leading-6 text-muted">
                Private local circles for verified adults. CircleTrust forms one small, verified local circle around your preferences. You can test profile edits, tighten your preferences, and see the match preview update without exposing exact location.
              </Text>
              <View className="mt-5 flex-row flex-wrap gap-2">
                <Pill label="21+ only" />
                <Pill label="Verified adults" />
                <Pill label="Small circles of 5–6" />
                <Pill label="No paid override" />
              </View>
            </View>`],
  [`              <View className="flex-row items-center justify-between gap-4">
                <View className="flex-1">
                  <Text className="text-base font-bold text-foreground">Use my location privately for matching</Text>
                  <Text className="mt-1 text-sm leading-5 text-muted">Members only see broad distance ranges such as {preferences.distanceRange}.</Text>
                </View>
                <Switch value={locationConsent} onValueChange={setLocationConsent} />
              </View>
            </View>`, `              <View className="flex-row items-center justify-between gap-4">
                <View className="flex-1">
                  <Text className="text-base font-bold text-foreground">Use my location privately for matching</Text>
                  <Text className="mt-1 text-sm leading-5 text-muted">Members only see broad distance ranges such as {preferences.distanceRange}.</Text>
                </View>
                <Switch value={locationConsent} onValueChange={setLocationConsent} />
              </View>
              <TouchableOpacity
                className={\`rounded-2xl px-4 py-4 \${readyForCircle ? "bg-primary" : "bg-border"}\`}
                activeOpacity={0.84}
                disabled={!readyForCircle}
                onPress={startCircleHatching}
              >
                <Text className="text-center font-bold text-background">Find my circle</Text>
              </TouchableOpacity>
              <Text className="text-center text-xs leading-4 text-muted">
                {hasCompletedFirstMatch ? "Repeat matches use a shorter hatching preview." : "First successful match opens with the full Circle Hatching experience."}
              </Text>
            </View>`],
  [`      />
    </ScreenContainer>
  );
}`, `      />
      {isHatching ? (
        <CircleHatchingOverlay
          isRepeatMatch={hasCompletedFirstMatch}
          memberCount={capacityPolicy.currentMemberCount}
          onComplete={finishCircleHatching}
        />
      ) : null}
    </ScreenContainer>
  );
}`],
]);

replaceInFile("app/(tabs)/circle.tsx", [
  [`import { useMemo, useState } from "react";
import { FlatList, Text, TouchableOpacity, View } from "react-native";`, `import { useEffect, useMemo, useState } from "react";
import { Animated, FlatList, Text, TouchableOpacity, View } from "react-native";`],
  [`function MemberCard({ member, onReport, onBlock }: { member: CircleMember; onReport: () => void; onBlock: () => void }) {
  return (
    <View className="rounded-3xl bg-surface p-5 border border-border">`, `function MemberCard({ member, onReport, onBlock, revealIndex }: { member: CircleMember; onReport: () => void; onBlock: () => void; revealIndex: number }) {
  const opacity = useMemo(() => new Animated.Value(revealIndex < 0 ? 1 : 0), [revealIndex]);
  const translateY = opacity.interpolate({ inputRange: [0, 1], outputRange: [16, 0] });

  useEffect(() => {
    if (revealIndex < 0) return;
    const timer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 1,
        duration: 420,
        useNativeDriver: true,
      }).start();
    }, revealIndex * 180);
    return () => clearTimeout(timer);
  }, [opacity, revealIndex]);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }} className="rounded-3xl bg-surface p-5 border border-border">`],
  [`    </View>
  );
}`, `    </Animated.View>
  );
}`],
  [`    verifiedHostPreview,
    requestCirclePlacement,`, `    verifiedHostPreview,
    circleRevealRun,
    requestCirclePlacement,`],
  [`  const [safetyMessage, setSafetyMessage] = useState("Safety tools are private. A report or block never appears inside the group chat.");`, `  const [safetyMessage, setSafetyMessage] = useState("Safety tools are private. A report or block never appears inside the group chat.");
  const revealMembers = circleRevealRun > 0;`],
  [`            <View className="rounded-[32px] bg-primary p-6">
              <Text className="text-sm font-semibold uppercase tracking-[2px] text-background/80">Active circle</Text>
              <Text className="mt-3 text-3xl font-bold leading-10 text-background">{capacityPolicy.currentCircleName}</Text>
              <Text className="mt-2 text-base leading-6 text-background/85">
                Strong match · {capacityPolicy.currentMemberCount} verified members · {capacityPolicy.isClosed ? "closed to new members" : "forming"} · built around {preferences.goals.slice(0, 2).join(" and ").toLowerCase()}.
              </Text>
            </View>`, `            <View className="rounded-[32px] bg-primary p-6">
              <Text className="text-sm font-semibold uppercase tracking-[2px] text-background/80">Your circle is ready</Text>
              <Text className="mt-3 text-3xl font-bold leading-10 text-background">{capacityPolicy.currentCircleName}</Text>
              <Text className="mt-2 text-base leading-6 text-background/85">
                {capacityPolicy.currentMemberCount} people aligned around your interests and goals · {capacityPolicy.isClosed ? "closed to new members" : "forming"} · built around {preferences.goals.slice(0, 2).join(" and ").toLowerCase()}.
              </Text>
            </View>`],
  [`            member={item}
            onReport={() => setSafetyMessage(\`A private report was opened for \${item.firstName}. This is not visible to the circle.\`)}`, `            member={item}
            revealIndex={revealMembers ? members.findIndex((member) => member.id === item.id) : -1}
            onReport={() => setSafetyMessage(\`A private report was opened for \${item.firstName}. This is not visible to the circle.\`)}`],
]);
