import * as Haptics from "expo-haptics";
import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Platform, StyleSheet, Text, View } from "react-native";

const FULL_STEPS = [
  { label: "We’re finding your circle…", delay: 900 },
  { label: "2 members found…", delay: 1050 },
  { label: "4 members aligned…", delay: 1050 },
  { label: "Almost ready…", delay: 1000 },
  { label: "Your circle is ready", delay: 1250 },
];

const SHORT_STEPS = [
  { label: "We’re finding your circle…", delay: 650 },
  { label: "Almost ready…", delay: 700 },
  { label: "Your circle is ready", delay: 850 },
];

function triggerHaptic(stage: number) {
  if (Platform.OS === "web") return;
  if (stage < 2) return;
  const style = stage >= 4 ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light;
  void Haptics.impactAsync(style);
}

export function CircleHatchingOverlay({
  isRepeatMatch,
  memberCount,
  onComplete,
}: {
  isRepeatMatch: boolean;
  memberCount: number;
  onComplete: () => void;
}) {
  const pulse = useRef(new Animated.Value(0)).current;
  const crack = useRef(new Animated.Value(0)).current;
  const reveal = useRef(new Animated.Value(0)).current;
  const [stepIndex, setStepIndex] = useState(0);
  const steps = useMemo(() => (isRepeatMatch ? SHORT_STEPS : FULL_STEPS), [isRepeatMatch]);

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: isRepeatMatch ? 900 : 1200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: isRepeatMatch ? 850 : 1150,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    pulseLoop.start();
    return () => pulseLoop.stop();
  }, [isRepeatMatch, pulse]);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    let elapsed = 0;

    steps.forEach((step, index) => {
      elapsed += step.delay;
      timers.push(
        setTimeout(() => {
          setStepIndex(index);
          triggerHaptic(index);
          Animated.timing(crack, {
            toValue: index / Math.max(steps.length - 1, 1),
            duration: 620,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }).start();
        }, elapsed),
      );
    });

    timers.push(
      setTimeout(() => {
        Animated.timing(reveal, {
          toValue: 1,
          duration: 780,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }).start(({ finished }) => {
          if (finished) onComplete();
        });
      }, elapsed + 900),
    );

    return () => timers.forEach(clearTimeout);
  }, [crack, onComplete, reveal, steps]);

  const glowScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });
  const eggScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.985, 1.025] });
  const crackOpacity = crack.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, 0.52, 1] });
  const lightScale = reveal.interpolate({ inputRange: [0, 1], outputRange: [0.2, 4.6] });
  const lightOpacity = reveal.interpolate({ inputRange: [0, 0.55, 1], outputRange: [0, 0.5, 0] });
  const fadeOut = reveal.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });

  return (
    <View style={styles.overlay}>
      <Animated.View style={[styles.expandingLight, { opacity: lightOpacity, transform: [{ scale: lightScale }] }]} />
      <Animated.View style={[styles.content, { opacity: fadeOut }]}> 
        <Text style={styles.brand}>CircleTrust</Text>
        <View style={styles.eggStage}>
          <Animated.View style={[styles.outerGlow, { transform: [{ scale: glowScale }] }]} />
          <Animated.View style={[styles.egg, { transform: [{ scale: eggScale }] }]}> 
            <Animated.View style={[styles.crack, styles.crackOne, { opacity: crackOpacity }]} />
            <Animated.View style={[styles.crack, styles.crackTwo, { opacity: crackOpacity }]} />
            <Animated.View style={[styles.crack, styles.crackThree, { opacity: crackOpacity }]} />
            <Animated.View style={[styles.innerLight, { opacity: crackOpacity }]} />
          </Animated.View>
        </View>
        <Text style={styles.title}>{steps[stepIndex]?.label ?? "We’re finding your circle…"}</Text>
        <Text style={styles.subtitle}>
          {stepIndex >= steps.length - 1
            ? `${memberCount} people aligned around your interests and goals`
            : "Matching verified adults by shared interests, goals, availability, and private distance ranges."}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0D0630",
    overflow: "hidden",
  },
  expandingLight: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "#FFFFFF",
  },
  content: {
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 34,
  },
  brand: {
    marginBottom: 34,
    color: "#C7A6FF",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 2.4,
    textTransform: "uppercase",
  },
  eggStage: {
    width: 220,
    height: 236,
    alignItems: "center",
    justifyContent: "center",
  },
  outerGlow: {
    position: "absolute",
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: "rgba(126, 53, 232, 0.34)",
    shadowColor: "#9B5CFF",
    shadowOpacity: 0.95,
    shadowRadius: 46,
    shadowOffset: { width: 0, height: 0 },
  },
  egg: {
    width: 126,
    height: 168,
    borderRadius: 68,
    borderTopLeftRadius: 78,
    borderTopRightRadius: 78,
    borderBottomLeftRadius: 62,
    borderBottomRightRadius: 62,
    backgroundColor: "#F7F2FF",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.72)",
    shadowColor: "#FFFFFF",
    shadowOpacity: 0.5,
    shadowRadius: 26,
    shadowOffset: { width: 0, height: 0 },
    overflow: "hidden",
  },
  innerLight: {
    position: "absolute",
    left: 38,
    top: 42,
    width: 54,
    height: 86,
    borderRadius: 28,
    backgroundColor: "rgba(199, 166, 255, 0.38)",
  },
  crack: {
    position: "absolute",
    width: 2,
    borderRadius: 4,
    backgroundColor: "#7E35E8",
  },
  crackOne: {
    left: 63,
    top: 38,
    height: 56,
    transform: [{ rotate: "-15deg" }],
  },
  crackTwo: {
    left: 79,
    top: 73,
    height: 44,
    transform: [{ rotate: "29deg" }],
  },
  crackThree: {
    left: 48,
    top: 84,
    height: 38,
    transform: [{ rotate: "-38deg" }],
  },
  title: {
    marginTop: 24,
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: -0.4,
  },
  subtitle: {
    marginTop: 12,
    maxWidth: 330,
    color: "#DCCEFF",
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
});
