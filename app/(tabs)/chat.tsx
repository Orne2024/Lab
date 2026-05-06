import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Text, TextInput, TouchableOpacity, View } from "react-native";

import { ScreenContainer } from "@/components/screen-container";
import { useCircleTrust } from "@/lib/circletrust-state";

type Message = {
  id: string;
  sender: string;
  body: string;
  time: string;
  mine: boolean;
};

const initialMessages: Message[] = [
  { id: "1", sender: "Jonah", body: "Welcome in. I suggested a quiet first meetup so everyone can ease into the circle.", time: "55m", mine: false },
  { id: "2", sender: "Elena", body: "That sounds good to me. A calm public place feels right for the first one.", time: "35m", mine: false },
  { id: "3", sender: "Maya", body: "Hi everyone, I’m glad to be here. I’m hoping for something steady and low-pressure.", time: "16m", mine: true },
];

export default function ChatScreen() {
  const { profile, preferences, capacityPolicy } = useCircleTrust();
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");

  const suggestedMessage = `Hi, I’m ${profile.firstName || "new here"}. I’m hoping for ${preferences.goals.slice(0, 2).join(" and ").toLowerCase()} and I’m most comfortable with ${preferences.meetupComfort.toLowerCase()}.`;

  const sendMessage = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    setMessages((current) => [
      ...current,
      { id: `${Date.now()}`, sender: profile.firstName || "You", body: trimmed, time: "now", mine: true },
    ]);
    setDraft("");
  };

  return (
    <ScreenContainer className="px-5 pt-2">
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 18, gap: 12 }}
          ListHeaderComponent={
            <View className="gap-4 pb-2">
              <View className="rounded-[32px] bg-primary p-6">
                <Text className="text-sm font-semibold uppercase tracking-[2px] text-background/80">Group chat</Text>
                <Text className="mt-3 text-3xl font-bold leading-10 text-background">{capacityPolicy.currentCircleName}</Text>
                <Text className="mt-2 text-base leading-6 text-background/85">A small verified space to start gently, not perform for strangers. Closed circles do not accept forced entry.</Text>
              </View>
              <View className="rounded-3xl bg-surface p-5 border border-border">
                <Text className="text-lg font-bold text-foreground">Gentle chat boundary</Text>
                <Text className="mt-2 text-sm leading-5 text-muted">
                  Keep early messages simple. Do not post exact addresses, live location, private documents, or pressure anyone to meet before the group is ready. If this circle is full, matching moves people into a sister circle instead of adding them here.
                </Text>
              </View>
              <View className="rounded-3xl bg-surface p-5 border border-border">
                <Text className="text-lg font-bold text-foreground">Suggested first message</Text>
                <Text className="mt-2 text-sm leading-5 text-muted">{suggestedMessage}</Text>
                <TouchableOpacity className="mt-4 rounded-2xl bg-background px-4 py-3 border border-border" activeOpacity={0.82} onPress={() => setDraft(suggestedMessage)}>
                  <Text className="text-center font-bold text-foreground">Use suggestion</Text>
                </TouchableOpacity>
              </View>
            </View>
          }
          renderItem={({ item }) => (
            <View className={`max-w-[86%] rounded-3xl p-4 border border-border ${item.mine ? "self-end bg-primary" : "self-start bg-surface"}`}>
              <Text className={`text-xs font-bold ${item.mine ? "text-background/80" : "text-muted"}`}>{item.mine ? profile.firstName || item.sender : item.sender} · {item.time}</Text>
              <Text className={`mt-2 text-base leading-6 ${item.mine ? "text-background" : "text-foreground"}`}>{item.body}</Text>
            </View>
          )}
        />
        <View className="mb-3 flex-row items-center gap-3 rounded-3xl bg-surface p-3 border border-border">
          <TextInput
            className="flex-1 px-2 py-3 text-base text-foreground"
            value={draft}
            onChangeText={setDraft}
            placeholder="Write a gentle first message"
            placeholderTextColor="#6F7973"
            returnKeyType="send"
            onSubmitEditing={sendMessage}
          />
          <TouchableOpacity className="rounded-2xl bg-primary px-5 py-3" activeOpacity={0.82} onPress={sendMessage}>
            <Text className="font-bold text-background">Send</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}
