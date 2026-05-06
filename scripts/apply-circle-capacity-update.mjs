import { readFileSync, writeFileSync } from 'node:fs';

const files = new Map();
const read = (path) => files.has(path) ? files.get(path) : readFileSync(path, 'utf8');
const write = (path, text) => files.set(path, text);
const saveAll = () => {
  for (const [path, text] of files) writeFileSync(path, text);
};

write('theme.config.js', `/** @type {const} */
const themeColors = {
  primary: { light: '#7C3AED', dark: '#A855F7' },
  background: { light: '#F7F2FF', dark: '#09051A' },
  surface: { light: '#FFFFFF', dark: '#140D2E' },
  foreground: { light: '#120A2F', dark: '#F8F4FF' },
  muted: { light: '#6D6382', dark: '#B9AEE2' },
  border: { light: '#E8DCF8', dark: '#2D1F55' },
  success: { light: '#6842D9', dark: '#C084FC' },
  warning: { light: '#8B5CF6', dark: '#D8B4FE' },
  error: { light: '#B4238B', dark: '#F0ABFC' },
};

module.exports = { themeColors };
`);

let themeProvider = read('lib/theme-provider.tsx');
themeProvider = themeProvider.replace('  console.log(value, themeVariables)\n\n', '');
write('lib/theme-provider.tsx', themeProvider);

let demo = read('lib/circletrust-demo.ts');
demo = demo.replace(`export interface CircleMember {
  id: string;
  firstName: string;
  role: "Host" | "Member";
  distanceRange: string;
  verified: boolean;
  interests: string[];
  goals: string[];
  matchReason: string;
}
`, `export interface CircleMember {
  id: string;
  firstName: string;
  role: "Host" | "Member";
  distanceRange: string;
  verified: boolean;
  interests: string[];
  goals: string[];
  matchReason: string;
}

export interface CircleCapacityPolicy {
  currentCircleName: string;
  nextCircleName: string;
  seriesNames: string[];
  defaultTargetSize: string;
  targetMinimum: number;
  targetMaximum: number;
  hardMaximum: number;
  currentMemberCount: number;
  isClosed: boolean;
  fullCircleMessage: string;
  premiumRule: string;
  hostRule: string;
}
`);
demo = demo.replace(`export const initialEvents: CircleEventItem[] = [`, `export const circleCapacityPolicy: CircleCapacityPolicy = {
  currentCircleName: "Sunday Growth Circle A",
  nextCircleName: "Sunday Growth Circle B",
  seriesNames: ["Sunday Growth Circle A", "Sunday Growth Circle B", "Sunday Growth Circle C"],
  defaultTargetSize: "5–6 members",
  targetMinimum: 5,
  targetMaximum: 6,
  hardMaximum: 10,
  currentMemberCount: circleMembers.length,
  isClosed: circleMembers.length >= 5,
  fullCircleMessage: "This circle is full. We’re forming a new similar circle with people who share your interests.",
  premiumRule: "Premium can receive priority placement in the next similar circle, but it never overrides a closed circle.",
  hostRule: "Verified hosts can create a new themed circle, but they cannot force users into an existing full circle.",
};

export const initialEvents: CircleEventItem[] = [`);
demo = demo.replace(`  "You have one active private group at a time, limited to 5–6 verified adults so the circle can become familiar.",
  "Profiles can be edited in this preview, and the Home and Circle tabs update from the same local state.",`, `  "You have one active private group at a time, limited to 5–6 verified adults so the circle can become familiar.",
  "A circle closes when it reaches its target size, and the hard maximum is 10 members.",
  "No one can pay to force entry into a full circle; premium only helps with priority placement in the next similar circle.",
  "When more people match the same criteria, CircleTrust forms a sister circle instead of expanding a closed one.",
  "Profiles can be edited in this preview, and the Home and Circle tabs update from the same local state.",`);
demo = demo.replace(`  { id: "new-circle", title: "Circle ready", body: "Your matched circle is available when your verification, preferences, and location consent are ready." },`, `  { id: "new-circle", title: "Circle ready", body: "Your matched circle is available when your verification, preferences, and location consent are ready. Closed circles stay closed; similar matches form sister circles." },`);
write('lib/circletrust-demo.ts', demo);

let state = read('lib/circletrust-state.tsx');
state = state.replace(`  defaultPreferences,
  profile as defaultProfile,
  type CirclePreferences,
  type EditableCircleProfile,
} from "@/lib/circletrust-demo";`, `  circleCapacityPolicy,
  defaultPreferences,
  profile as defaultProfile,
  type CircleCapacityPolicy,
  type CirclePreferences,
  type EditableCircleProfile,
} from "@/lib/circletrust-demo";`);
state = state.replace(`  locationConsent: boolean;
  lastSavedMessage: string;`, `  locationConsent: boolean;
  capacityPolicy: CircleCapacityPolicy;
  circlePlacementMessage: string;
  premiumPreview: boolean;
  verifiedHostPreview: boolean;
  lastSavedMessage: string;`);
state = state.replace(`  setLocationConsent: (enabled: boolean) => void;
  saveProfile: () => void;`, `  setLocationConsent: (enabled: boolean) => void;
  requestCirclePlacement: () => void;
  togglePremiumPreview: () => void;
  toggleHostPreview: () => void;
  saveProfile: () => void;`);
state = state.replace(`  const [lastSavedMessage, setLastSavedMessage] = useState("Profile and preferences are connected locally for this MVP preview.");`, `  const [circlePlacementMessage, setCirclePlacementMessage] = useState(circleCapacityPolicy.fullCircleMessage);
  const [premiumPreview, setPremiumPreview] = useState(false);
  const [verifiedHostPreview, setVerifiedHostPreview] = useState(false);
  const [lastSavedMessage, setLastSavedMessage] = useState("Profile and preferences are connected locally for this MVP preview.");`);
state = state.replace(`  const saveProfile = useCallback(() => {
    setLastSavedMessage(makeSavedMessage(profile, preferences));
  }, [profile, preferences]);`, `  const requestCirclePlacement = useCallback(() => {
    const priority = premiumPreview ? " Premium priority is applied to the next similar circle only." : " Free placement joins the next similar circle in order.";
    setCirclePlacementMessage(circleCapacityPolicy.fullCircleMessage + " " + circleCapacityPolicy.nextCircleName + " is forming now." + priority);
  }, [premiumPreview]);

  const togglePremiumPreview = useCallback(() => {
    setPremiumPreview((current) => !current);
  }, []);

  const toggleHostPreview = useCallback(() => {
    setVerifiedHostPreview((current) => !current);
  }, []);

  const saveProfile = useCallback(() => {
    setLastSavedMessage(makeSavedMessage(profile, preferences));
  }, [profile, preferences]);`);
state = state.replace(`    setLocationConsent(true);
    setLastSavedMessage("Preview profile reset to the default CircleTrust tester.");`, `    setLocationConsent(true);
    setCirclePlacementMessage(circleCapacityPolicy.fullCircleMessage);
    setPremiumPreview(false);
    setVerifiedHostPreview(false);
    setLastSavedMessage("Preview profile reset to the default CircleTrust tester.");`);
state = state.replace(`      locationConsent,
      lastSavedMessage,`, `      locationConsent,
      capacityPolicy: circleCapacityPolicy,
      circlePlacementMessage,
      premiumPreview,
      verifiedHostPreview,
      lastSavedMessage,`);
state = state.replace(`      setLocationConsent,
      saveProfile,`, `      setLocationConsent,
      requestCirclePlacement,
      togglePremiumPreview,
      toggleHostPreview,
      saveProfile,`);
state = state.replace(`      ageConfirmed,
      lastSavedMessage,
      locationConsent,`, `      ageConfirmed,
      circlePlacementMessage,
      lastSavedMessage,
      locationConsent,
      premiumPreview,
      verifiedHostPreview,`);
state = state.replace(`      resetPreviewState,
      saveProfile,`, `      requestCirclePlacement,
      resetPreviewState,
      saveProfile,
      toggleHostPreview,
      togglePremiumPreview,`);
write('lib/circletrust-state.tsx', state);

let home = read('app/(tabs)/index.tsx');
home = home.replace(`    locationConsent,
    verificationStatus,
    lastSavedMessage,`, `    locationConsent,
    verificationStatus,
    capacityPolicy,
    circlePlacementMessage,
    premiumPreview,
    lastSavedMessage,`);
home = home.replace(`              <View className="mt-5 flex-row flex-wrap gap-2">
                <Pill label="21+ only" />
                <Pill label="Verified adults" />
                <Pill label="No public browsing" />
              </View>`, `              <View className="mt-5 flex-row flex-wrap gap-2">
                <Pill label="21+ only" />
                <Pill label="Verified adults" />
                <Pill label="Small circles of 5–6" />
                <Pill label="No paid override" />
              </View>`);
home = home.replace(`            <View className="rounded-3xl bg-surface p-5 border border-border gap-4">
              <Text className="text-2xl font-bold text-foreground">Welcome, {profile.firstName}</Text>`, `            <View className="rounded-3xl bg-surface p-5 border border-border gap-4">
              <Text className="text-2xl font-bold text-foreground">Circle capacity protected</Text>
              <Text className="text-sm leading-5 text-muted">
                {capacityPolicy.currentCircleName} is {capacityPolicy.isClosed ? "closed" : "forming"} at {capacityPolicy.currentMemberCount} members. Default target size is {capacityPolicy.defaultTargetSize}; hard maximum is {capacityPolicy.hardMaximum}. {circlePlacementMessage}
              </Text>
              <Text className="text-sm leading-5 text-muted">
                Premium status: {premiumPreview ? "priority for the next similar circle" : "off for this preview"}. Premium cannot force entry into a closed circle.
              </Text>
            </View>

            <View className="rounded-3xl bg-surface p-5 border border-border gap-4">
              <Text className="text-2xl font-bold text-foreground">Welcome, {profile.firstName}</Text>`);
write('app/(tabs)/index.tsx', home);

let circle = read('app/(tabs)/circle.tsx');
circle = circle.replace(`  const { profile, preferences, verificationStatus } = useCircleTrust();`, `  const {
    profile,
    preferences,
    verificationStatus,
    capacityPolicy,
    circlePlacementMessage,
    premiumPreview,
    verifiedHostPreview,
    requestCirclePlacement,
    togglePremiumPreview,
    toggleHostPreview,
  } = useCircleTrust();`);
circle = circle.replace(`              <Text className="mt-3 text-3xl font-bold leading-10 text-background">Sunday Growth Circle</Text>
              <Text className="mt-2 text-base leading-6 text-background/85">
                Strong match · 5 verified members · built around {preferences.goals.slice(0, 2).join(" and ").toLowerCase()}.
              </Text>`, `              <Text className="mt-3 text-3xl font-bold leading-10 text-background">{capacityPolicy.currentCircleName}</Text>
              <Text className="mt-2 text-base leading-6 text-background/85">
                Strong match · {capacityPolicy.currentMemberCount} verified members · {capacityPolicy.isClosed ? "closed to new members" : "forming"} · built around {preferences.goals.slice(0, 2).join(" and ").toLowerCase()}.
              </Text>`);
circle = circle.replace(`            <View className="rounded-3xl bg-surface p-5 border border-border">
              <Text className="text-lg font-bold text-foreground">What stays private</Text>`, `            <View className="rounded-3xl bg-surface p-5 border border-border gap-3">
              <Text className="text-lg font-bold text-foreground">Full circle behavior</Text>
              <Text className="text-sm leading-5 text-muted">
                Target size is {capacityPolicy.defaultTargetSize}. The hard maximum is {capacityPolicy.hardMaximum}, and this circle closes once it reaches the target so the small-group trust model stays protected.
              </Text>
              <Text className="text-sm leading-5 text-muted">{circlePlacementMessage}</Text>
              <Text className="text-sm leading-5 text-muted">Sister circles: {capacityPolicy.seriesNames.join(" · ")}</Text>
              <TouchableOpacity className="rounded-2xl bg-primary px-4 py-3" activeOpacity={0.82} onPress={requestCirclePlacement}>
                <Text className="text-center font-bold text-background">Try matching with full circle</Text>
              </TouchableOpacity>
              <View className="flex-row gap-2">
                <TouchableOpacity className={\`flex-1 rounded-2xl px-3 py-3 border border-border \${premiumPreview ? "bg-primary" : "bg-background"}\`} activeOpacity={0.82} onPress={togglePremiumPreview}>
                  <Text className={\`text-center text-xs font-bold \${premiumPreview ? "text-background" : "text-foreground"}\`}>Premium priority</Text>
                </TouchableOpacity>
                <TouchableOpacity className={\`flex-1 rounded-2xl px-3 py-3 border border-border \${verifiedHostPreview ? "bg-primary" : "bg-background"}\`} activeOpacity={0.82} onPress={toggleHostPreview}>
                  <Text className={\`text-center text-xs font-bold \${verifiedHostPreview ? "text-background" : "text-foreground"}\`}>Verified host</Text>
                </TouchableOpacity>
              </View>
              <Text className="text-xs leading-4 text-muted">{capacityPolicy.premiumRule} {capacityPolicy.hostRule}</Text>
            </View>

            <View className="rounded-3xl bg-surface p-5 border border-border">
              <Text className="text-lg font-bold text-foreground">What stays private</Text>`);
write('app/(tabs)/circle.tsx', circle);

let chat = read('app/(tabs)/chat.tsx');
chat = chat.replace(`  const { profile, preferences } = useCircleTrust();`, `  const { profile, preferences, capacityPolicy } = useCircleTrust();`);
chat = chat.replace(`                <Text className="mt-3 text-3xl font-bold leading-10 text-background">Sunday Growth Circle</Text>
                <Text className="mt-2 text-base leading-6 text-background/85">A small verified space to start gently, not perform for strangers.</Text>`, `                <Text className="mt-3 text-3xl font-bold leading-10 text-background">{capacityPolicy.currentCircleName}</Text>
                <Text className="mt-2 text-base leading-6 text-background/85">A small verified space to start gently, not perform for strangers. Closed circles do not accept forced entry.</Text>`);
chat = chat.replace(`                  Keep early messages simple. Do not post exact addresses, live location, private documents, or pressure anyone to meet before the group is ready.`, `                  Keep early messages simple. Do not post exact addresses, live location, private documents, or pressure anyone to meet before the group is ready. If this circle is full, matching moves people into a sister circle instead of adding them here.`);
write('app/(tabs)/chat.tsx', chat);

let events = read('app/(tabs)/events.tsx');
events = events.replace(`  const { preferences } = useCircleTrust();`, `  const { preferences, capacityPolicy } = useCircleTrust();`);
events = events.replace(`                Use public general meeting points only. Your current comfort setting is {preferences.meetupComfort.toLowerCase()}.`, `                Use public general meeting points only. Your current comfort setting is {preferences.meetupComfort.toLowerCase()}. This meetup belongs to {capacityPolicy.currentCircleName}, which stays closed once full.`);
events = events.replace(`                Keep it broad and public for testing: “coffee shop near the park,” not a home address, exact coordinates, or live location.`, `                Keep it broad and public for testing: “coffee shop near the park,” not a home address, exact coordinates, or live location. Hosts can create new themed circles, not force people into a full one.`);
write('app/(tabs)/events.tsx', events);

let profile = read('app/(tabs)/profile.tsx');
profile = profile.replace(`    verificationStatus,
    lastSavedMessage,`, `    verificationStatus,
    capacityPolicy,
    premiumPreview,
    verifiedHostPreview,
    circlePlacementMessage,
    lastSavedMessage,`);
profile = profile.replace(`    saveProfile,
    resetPreviewState,`, `    saveProfile,
    resetPreviewState,
    togglePremiumPreview,
    toggleHostPreview,`);
profile = profile.replace(`            <View className="flex-row justify-between gap-4">
              <Text className="flex-1 text-muted">Plan</Text>
              <Text className="font-bold text-foreground">Free preview</Text>
            </View>
            <View className="flex-row justify-between gap-4">
              <Text className="flex-1 text-muted">Premium timing</Text>
              <Text className="font-bold text-foreground">Optional after trust builds</Text>
            </View>`, `            <View className="flex-row justify-between gap-4">
              <Text className="flex-1 text-muted">Active circle</Text>
              <Text className="font-bold text-foreground">{capacityPolicy.currentCircleName}</Text>
            </View>
            <View className="flex-row justify-between gap-4">
              <Text className="flex-1 text-muted">Circle capacity</Text>
              <Text className="font-bold text-foreground">{capacityPolicy.currentMemberCount}/{capacityPolicy.defaultTargetSize} closed</Text>
            </View>
            <Text className="text-sm leading-5 text-muted">{circlePlacementMessage}</Text>
            <TouchableOpacity className={\`rounded-2xl px-4 py-3 border border-border \${premiumPreview ? "bg-primary" : "bg-background"}\`} activeOpacity={0.82} onPress={togglePremiumPreview}>
              <Text className={\`text-center font-bold \${premiumPreview ? "text-background" : "text-foreground"}\`}>Preview premium priority for next sister circle</Text>
            </TouchableOpacity>
            <TouchableOpacity className={\`rounded-2xl px-4 py-3 border border-border \${verifiedHostPreview ? "bg-primary" : "bg-background"}\`} activeOpacity={0.82} onPress={toggleHostPreview}>
              <Text className={\`text-center font-bold \${verifiedHostPreview ? "text-background" : "text-foreground"}\`}>Preview verified host circle creation</Text>
            </TouchableOpacity>
            <Text className="text-xs leading-4 text-muted">{capacityPolicy.premiumRule} {capacityPolicy.hostRule}</Text>`);
write('app/(tabs)/profile.tsx', profile);

let server = read('server/db.ts');
server = server.replace(`export type CircleStatus = "forming" | "locked" | "archived";`, `export type CircleStatus = "forming" | "locked" | "archived";`);
server = server.replace(`  memberCount: number;
  targetSize: string;
  privacyRule: string;`, `  memberCount: number;
  targetSize: string;
  targetMinimum: number;
  targetMaximum: number;
  hardMaximum: number;
  closedForNewMembers: boolean;
  nextSimilarCircleName: string;
  fullCircleMessage: string;
  premiumRule: string;
  hostRule: string;
  privacyRule: string;`);
server = server.replace(`const DEMO_USER_ID = 1;`, `const DEMO_USER_ID = 1;
const CIRCLE_TARGET_MINIMUM = 5;
const CIRCLE_TARGET_MAXIMUM = 6;
const CIRCLE_HARD_MAXIMUM = 10;
const FULL_CIRCLE_MESSAGE = "This circle is full. We’re forming a new similar circle with people who share your interests.";
const PREMIUM_RULE = "Premium users can receive priority placement in the next similar circle, but they cannot override a closed circle.";
const HOST_RULE = "Verified hosts can create a new themed circle, but they cannot force users into an existing full circle.";`);
server = server.replace(`    compatibilityScore,
    circle: buildActiveCircle(compatibilityScore),`, `    compatibilityScore,
    circle: buildActiveCircle(compatibilityScore),
    placement: {
      blockedFromClosedCircle: demoMembers.length >= CIRCLE_TARGET_MINIMUM,
      nextSimilarCircleName: "Sunday Growth Circle B",
      message: FULL_CIRCLE_MESSAGE,
      premiumRule: PREMIUM_RULE,
      hostRule: HOST_RULE,
    },`);
server = server.replace(`      description: "Faster rematching and priority placement in new circles.",`, `      description: "Priority placement in the next similar circle; never paid override of a closed circle.",`);
server = server.replace(`      description: "Create a new circle after identity verification is approved.",`, `      description: "Create a new themed circle after verification; never force users into a full one.",`);
server = server.replace(`    name: "Sunday Growth Circle",
    status: "locked",`, `    name: "Sunday Growth Circle A",
    status: demoMembers.length >= CIRCLE_TARGET_MINIMUM ? "locked" : "forming",`);
server = server.replace(`    memberCount: demoMembers.length,
    targetSize: "5–6 members",
    privacyRule: "Exact locations and cities are never shown. Distance is displayed only as ranges.",`, `    memberCount: demoMembers.length,
    targetSize: "5–6 members",
    targetMinimum: CIRCLE_TARGET_MINIMUM,
    targetMaximum: CIRCLE_TARGET_MAXIMUM,
    hardMaximum: CIRCLE_HARD_MAXIMUM,
    closedForNewMembers: demoMembers.length >= CIRCLE_TARGET_MINIMUM,
    nextSimilarCircleName: "Sunday Growth Circle B",
    fullCircleMessage: FULL_CIRCLE_MESSAGE,
    premiumRule: PREMIUM_RULE,
    hostRule: HOST_RULE,
    privacyRule: "Exact locations and cities are never shown. Distance is displayed only as ranges. Closed circles stay closed; similar matches create sister circles.",`);
write('server/db.ts', server);

let tests = read('tests/circletrust-mvp.test.ts');
tests = tests.replace(`import { circleMembers, initialEvents, matchingRules, notificationCards } from "../lib/circletrust-demo";`, `import { circleCapacityPolicy, circleMembers, initialEvents, matchingRules, notificationCards } from "../lib/circletrust-demo";`);
tests = tests.replace(`  it("keeps active circles within the intended 5–6 verified member size", () => {
    expect(circleMembers.length).toBeGreaterThanOrEqual(5);
    expect(circleMembers.length).toBeLessThanOrEqual(6);
    expect(circleMembers.every((member) => member.verified)).toBe(true);
  });`, `  it("keeps active circles within the intended 5–6 verified member size", () => {
    expect(circleMembers.length).toBeGreaterThanOrEqual(5);
    expect(circleMembers.length).toBeLessThanOrEqual(6);
    expect(circleMembers.every((member) => member.verified)).toBe(true);
  });

  it("protects closed circles and forms sister circles instead of allowing paid overrides", () => {
    expect(circleCapacityPolicy.defaultTargetSize).toBe("5–6 members");
    expect(circleCapacityPolicy.hardMaximum).toBe(10);
    expect(circleCapacityPolicy.isClosed).toBe(true);
    expect(circleCapacityPolicy.fullCircleMessage).toBe("This circle is full. We’re forming a new similar circle with people who share your interests.");
    expect(circleCapacityPolicy.seriesNames).toEqual(["Sunday Growth Circle A", "Sunday Growth Circle B", "Sunday Growth Circle C"]);
    expect(circleCapacityPolicy.premiumRule.toLowerCase()).toContain("never overrides a closed circle");
    expect(circleCapacityPolicy.hostRule.toLowerCase()).toContain("cannot force users into an existing full circle");
  });`);
tests = tests.replace(`    expect(matchingRules.join(" ").toLowerCase()).toContain("one active private group");`, `    expect(matchingRules.join(" ").toLowerCase()).toContain("one active private group");
    expect(matchingRules.join(" ").toLowerCase()).toContain("hard maximum is 10");
    expect(matchingRules.join(" ").toLowerCase()).toContain("sister circle");`);
tests = tests.replace(`    expect(homeSource).toContain("Private local circles for verified adults.");
  });`, `    expect(homeSource).toContain("Private local circles for verified adults.");
  });

  it("uses the requested purple and dark CircleTrust app palette", () => {
    const themeSource = readFileSync(join(process.cwd(), "theme.config.js"), "utf8");
    expect(themeSource).toContain("#7C3AED");
    expect(themeSource).toContain("#09051A");
    expect(themeSource).toContain("#140D2E");
    expect(themeSource).not.toContain("#31584A");
  });`);
write('tests/circletrust-mvp.test.ts', tests);

saveAll();
