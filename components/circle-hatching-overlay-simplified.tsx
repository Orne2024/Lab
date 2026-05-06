import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Platform, StyleSheet, Text, View } from "react-native";

/**
 * Simplified Matching Screen
 * 
 * A premium, minimal matching animation with:
 * - Glowing egg animation with subtle pulse
 * - Single consistent flow (no first-time vs repeat distinction)
 * - Light-expand transition on completion
 * - Text progression: "We're finding your circle…" → "Your circle is ready"
 */

const STEPS = [
  { label: "We're finding your circle…", delay: 800 },
  { label: "Almost ready…", delay: 900 },
  { label: "Your circle is ready", delay: 1000 },
];

function triggerHaptic(stage: number) {
  if (Platform.OS === "web") return;
  if (stage < 2) return;
  const style = stage >= 2 ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light;
  void Haptics.impactAsync(style);
}

export function CircleHatchingOverlaySimplified({
  memberCount,
  onComplete,
}: {
  memberCount: number;
  onComplete: () => void;
}) {
  const pulse = useRef(new Animated.Value(0)).current;
  const reveal = useRef(new Animated.Value(0)).current;
  const [stepIndex, setStepIndex] = useState(0);

  // Continuous pulse animation for the egg glow
  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1150,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    pulseLoop.start();
    return () => pulseLoop.stop();
  }, [pulse]);

  // Text progression and reveal animation
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    let elapsed = 0;

    STEPS.forEach((step, index) => {
      elapsed += step.delay;
      timers.push(
        setTimeout(() => {
          setStepIndex(index);
          triggerHaptic(index);
        }, elapsed),
      );
    });

    // Trigger reveal animation after all steps
    timers.push(
      setTimeout(() => {
        Animated.timing(reveal, {
          toValue: 1,
          duration: 800,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }).start(({ finished }) => {
          if (finished) onComplete();
        });
      }, elapsed + 800),
    );

    return () => timers.forEach(clearTimeout);
  }, [reveal, onComplete]);

  const glowScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });
  const eggScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.985, 1.025] });
  const lightScale = reveal.interpolate({ inputRange: [0, 1], outputRange: [0.2, 4.6] });
  const lightOpacity = reveal.interpolate({ inputRange: [0, 0.55, 1], outputRange: [0, 0.5, 0] });
  const fadeOut = reveal.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });

  return (
    <View style={styles.overlay}>
      <Animated.View style={[styles.expandingLight, { opacity: lightOpacity, transform: [{ scale: lightScale }] }]} />
      <Animated.View style={[styles.content, { opacity: fadeOut }]}>
        <Text style={styles.brand}>CircleTrust</Text>
        <View style={styles.eggStage}>
          {/* Outer glow that pulses */}
          <Animated.View style={[styles.outerGlow, { transform: [{ scale: glowScale }] }]} />
          {/* Egg with subtle pulse */}
          <Animated.View style={[styles.egg, { transform: [{ scale: eggScale }] }]}>
            <Animated.View style={[styles.innerLight, { opacity: eggScale }]} />
          </Animated.View>
        </View>
        <Text style={styles.title}>{STEPS[stepIndex]?.label ?? "We're finding your circle…"}</Text>
        <Text style={styles.subtitle}>
          {stepIndex >= STEPS.length - 1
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
