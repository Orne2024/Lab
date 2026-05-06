import { useState, useEffect } from "react";
import { FlatList, Text, TextInput, TouchableOpacity, View, ActivityIndicator } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { MeetupCard } from "@/components/meetup-card";
import { initialEvents, type CircleEventItem, type RsvpStatus } from "@/lib/circletrust-demo";
import { useCircleTrust } from "@/lib/circletrust-state";
import { trpc } from "@/lib/trpc";
import type { MeetupSuggestion } from "@/server/_core/meetupSuggestionEngine";

export default function EventsScreen() {
  const { preferences, capacityPolicy } = useCircleTrust();
  const [events, setEvents] = useState<CircleEventItem[]>(initialEvents);
  const [title, setTitle] = useState("Sunday check-in walk");
  const [meetingPoint, setMeetingPoint] = useState("Public trail entrance near the library");
  const [suggestions, setSuggestions] = useState<MeetupSuggestion[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  // Query meetup suggestions
  const meetupQuery = trpc.circleTrust.meetupSuggestions.useQuery(
    {
      city: "nearby",
      interests: preferences.interests,
      goals: preferences.goals,
      energy: preferences.personality,
    },
    {
      enabled: true,
      staleTime: 60 * 60 * 1000, // 1 hour
    },
  );

  useEffect(() => {
    if (meetupQuery.data) {
      setSuggestions(meetupQuery.data);
      setLoadingSuggestions(false);
    } else if (meetupQuery.isLoading) {
      setLoadingSuggestions(true);
    }
  }, [meetupQuery.data, meetupQuery.isLoading]);

  const createEvent = () => {
    const cleanTitle = title.trim();
    const cleanPoint = meetingPoint.trim();
    if (!cleanTitle || !cleanPoint) return;
    setEvents((current) => [
      {
        id: `${Date.now()}`,
        title: cleanTitle,
        dateLabel: "Next available weekend",
        meetingPoint: cleanPoint,
        notes: `General meeting point only. This plan should respect your current comfort setting: ${preferences.meetupComfort}.`,
        going: 1,
        maybe: 0,
        myRsvp: "going",
      },
      ...current,
    ]);
    setTitle("");
    setMeetingPoint("");
  };

  const updateRsvp = (eventId: string, status: RsvpStatus) => {
    setEvents((current) =>
      current.map((event) => {
        if (event.id !== eventId || event.myRsvp === status) return event;
        const previousGoing = event.myRsvp === "going" ? event.going - 1 : event.going;
        const previousMaybe = event.myRsvp === "maybe" ? event.maybe - 1 : event.maybe;
        return {
          ...event,
          going: status === "going" ? previousGoing + 1 : previousGoing,
          maybe: status === "maybe" ? previousMaybe + 1 : previousMaybe,
          myRsvp: status,
        };
      }),
    );
  };

  const handleUseSuggestion = (suggestion: MeetupSuggestion) => {
    setTitle(suggestion.title);
    setMeetingPoint(suggestion.cityArea);
  };

  return (
    <ScreenContainer className="px-5 pt-2">
      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 28, gap: 12 }}
        ListHeaderComponent={
          <View className="gap-4 pb-2">
            <View className="rounded-[32px] bg-primary p-6">
              <Text className="text-sm font-semibold uppercase tracking-[2px] text-background/80">Meetups</Text>
              <Text className="mt-3 text-3xl font-bold leading-10 text-background">Plan the first hello with care.</Text>
              <Text className="mt-2 text-base leading-6 text-background/85">
                Use public general meeting points only. Your current comfort setting is {preferences.meetupComfort.toLowerCase()}. This meetup belongs to {capacityPolicy.currentCircleName}, which stays closed once full.
              </Text>
            </View>

            {/* City Ideas for Your Circle Section */}
            <View className="gap-3">
              <View>
                <Text className="text-xl font-bold text-foreground">City ideas for your circle</Text>
                <Text className="mt-1 text-sm leading-5 text-muted">Ideas based on your circle's energy and location</Text>
              </View>

              {loadingSuggestions ? (
                <View className="rounded-3xl bg-surface p-8 border border-border items-center justify-center">
                  <ActivityIndicator size="large" color="#9B5CFF" />
                  <Text className="mt-3 text-sm text-muted">Finding great spots for your circle...</Text>
                </View>
              ) : suggestions.length > 0 ? (
                <View className="gap-3">
                  {suggestions.map((suggestion) => (
                    <MeetupCard
                      key={suggestion.id}
                      suggestion={suggestion}
                      onUseIdea={handleUseSuggestion}
                    />
                  ))}
                </View>
              ) : (
                <View className="rounded-3xl bg-surface p-5 border border-border">
                  <Text className="text-sm text-muted">No suggestions available at this time. Try adjusting your preferences.</Text>
                </View>
              )}
            </View>

            <View className="rounded-3xl bg-surface p-5 border border-border gap-3">
              <Text className="text-lg font-bold text-foreground">Suggest a public meetup</Text>
              <Text className="text-sm leading-5 text-muted">
                Keep it broad and public for testing: "coffee shop near the park," not a home address, exact coordinates, or live location. Hosts can create new themed circles, not force people into a full one.
              </Text>
              <TextInput className="rounded-2xl bg-background px-4 py-4 text-foreground border border-border" value={title} onChangeText={setTitle} placeholder="Meetup title" placeholderTextColor="#6F7973" />
              <TextInput className="rounded-2xl bg-background px-4 py-4 text-foreground border border-border" value={meetingPoint} onChangeText={setMeetingPoint} placeholder="General public meeting point" placeholderTextColor="#6F7973" />
              <TouchableOpacity className="rounded-2xl bg-primary px-5 py-4" activeOpacity={0.82} onPress={createEvent}>
                <Text className="text-center font-bold text-background">Suggest first meetup</Text>
              </TouchableOpacity>
            </View>

            <Text className="mt-2 text-xl font-bold text-foreground">Upcoming</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View className="rounded-3xl bg-surface p-5 border border-border">
            <Text className="text-xl font-bold text-foreground">{item.title}</Text>
            <Text className="mt-1 text-sm font-semibold text-primary">{item.dateLabel}</Text>
            <Text className="mt-3 text-sm font-semibold text-foreground">General public meeting point</Text>
            <Text className="mt-1 text-sm leading-5 text-muted">{item.meetingPoint}</Text>
            <Text className="mt-3 text-sm leading-5 text-muted">{item.notes}</Text>
            <View className="mt-4 flex-row gap-2">
              {(["going", "maybe", "declined"] as RsvpStatus[]).map((status) => (
                <TouchableOpacity key={status} className={`flex-1 rounded-2xl px-3 py-3 border border-border ${item.myRsvp === status ? "bg-primary" : "bg-background"}`} activeOpacity={0.78} onPress={() => updateRsvp(item.id, status)}>
                  <Text className={`text-center text-xs font-bold capitalize ${item.myRsvp === status ? "text-background" : "text-foreground"}`}>{status}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text className="mt-3 text-xs text-muted">{item.going} going · {item.maybe} maybe</Text>
          </View>
        )}
      />
    </ScreenContainer>
  );
}
