import { Text, TouchableOpacity, View } from "react-native";
import type { MeetupSuggestion } from "@/server/_core/meetupSuggestionEngine";

export interface MeetupCardProps {
  suggestion: MeetupSuggestion;
  onUseIdea: (suggestion: MeetupSuggestion) => void;
}

export function MeetupCard({ suggestion, onUseIdea }: MeetupCardProps) {
  return (
    <View className="rounded-3xl bg-surface p-5 border border-border gap-3">
      {/* Title */}
      <Text className="text-lg font-bold text-foreground">{suggestion.title}</Text>

      {/* Description */}
      <Text className="text-sm leading-5 text-muted">{suggestion.description}</Text>

      {/* Location and Distance Info */}
      <View className="gap-1">
        <Text className="text-xs font-semibold text-primary">
          {suggestion.cityArea} • {suggestion.distanceRange}
        </Text>
        <Text className="text-xs leading-4 text-muted">{suggestion.whyItFits}</Text>
      </View>

      {/* Safety Note */}
      <View className="rounded-2xl bg-background px-3 py-2 border border-border">
        <Text className="text-xs font-semibold text-foreground">Safety</Text>
        <Text className="mt-1 text-xs leading-4 text-muted">{suggestion.safetyNote}</Text>
      </View>

      {/* Use This Idea Button */}
      <TouchableOpacity
        className="rounded-2xl bg-primary px-5 py-3 mt-2"
        activeOpacity={0.82}
        onPress={() => onUseIdea(suggestion)}
      >
        <Text className="text-center font-bold text-background text-sm">Use this idea</Text>
      </TouchableOpacity>
    </View>
  );
}
