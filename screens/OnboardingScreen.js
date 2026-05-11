import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import { 
  User, 
  MapPin, 
  Phone, 
  Calendar, 
  CheckCircle2, 
  Camera, 
  ChevronRight, 
  UploadCloud,
  Briefcase,
  Sparkles,
  Heart,
  Clock,
  Shield,
  Smile
} from "lucide-react-native";
import { useAuth } from "../hooks/use-auth";
import * as Api from "../lib/_core/api";
import { 
  interestOptions, 
  backgroundOptions, 
  meetupVibeOptions, 
  goalOptions, 
  availabilityOptions, 
  distanceOptions, 
  meetupComfortOptions 
} from "../lib/circletrust-demo";
import { useCircleTrust } from "../lib/circletrust-state";

const INTEREST_EMOJIS = {
  Sports: "⚽", Dance: "💃", Prayer: "🙏", Study: "📚", Walking: "🚶",
  Books: "📖", Volunteer: "🤝", Coffee: "☕", Cooking: "🍳", Parenting: "👪",
  Museums: "🏛️", Restaurants: "🍽️", "Board games": "🎲", Hiking: "🥾", Art: "🎨",
  Music: "🎵", "Business conversations": "💼", Wellness: "🧘", Photography: "📷",
  Movies: "🍿", "Local events": "🎟️", Traveling: "✈️", Gaming: "🎮",
  "Language exchange": "🗣️", Entrepreneurship: "🚀"
};

export default function OnboardingScreen() {
  const router = useRouter();
  const { user, updateUser } = useAuth();
  const { updateProfile, updatePreferences, setVerificationStatus } = useCircleTrust();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Step 1: Background & Interests
  const [shortIntro, setShortIntro] = useState("");
  const [backgrounds, setBackgrounds] = useState([]);
  const [customBackground, setCustomBackground] = useState("");
  const [interests, setInterests] = useState([]);

  // Step 2: Vibe, Goals & Availability
  const [meetupVibes, setMeetupVibes] = useState([]);
  const [goals, setGoals] = useState([]);
  const [availability, setAvailability] = useState([]);

  // Step 3: Preferences & Verification
  const [distanceRange, setDistanceRange] = useState(distanceOptions[0]);
  const [meetupComfort, setMeetupComfort] = useState(meetupComfortOptions[0]);
  const [idFront, setIdFront] = useState(null);
  const [idBack, setIdBack] = useState(null);
  const [selfie, setSelfie] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user && user.isFirstLogin === false) {
      router.replace("/(tabs)/profile");
    }
  }, [user]);

  const toggleItem = (list, setList, item) => {
    if (list.includes(item)) {
      setList(list.filter(i => i !== item));
    } else {
      setList([...list, item]);
    }
  };

  const handleNextStep = () => {
    if (step < 3) setStep(step + 1);
  };

  const handleBackStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const pickImage = async (type) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission denied", "We need access to your photos to upload your documents.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      if (type === "front") setIdFront(uri);
      else if (type === "back") setIdBack(uri);
      else if (type === "selfie") setSelfie(uri);
    }
  };

  const handleSubmit = async () => {
    console.log("[Onboarding] Submitting application process started...");
    
    setError("");
    setLoading(true);
    
    try {
      // 1. Update Profile on Server
      console.log("[Onboarding] Sending profile data to server...");
      
      // Add a 15 second timeout to the API calls
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Request timed out. Please check your connection.")), 15000)
      );

      await Promise.race([
        Api.updateUserProfile({
          firstName: user.name?.split(" ")[0] || "Member",
          city: user.city || "Nearby",
          bio: shortIntro,
          gender: user.gender,
          backgrounds,
          customBackground,
          interests,
          meetupVibes,
          goals,
          availability,
          distanceRange,
          meetupComfort
        }),
        timeoutPromise
      ]);
      
      console.log("[Onboarding] Server profile update successful.");

      // 2. Upload Documents (if provided)
      if (idFront && idBack && selfie) {
        console.log("[Onboarding] Uploading identification documents...");
        const formData = new FormData();
        // @ts-ignore - FormData handling in React Native
        formData.append("idFront", { uri: idFront, name: "id_front.jpg", type: "image/jpeg" });
        // @ts-ignore
        formData.append("idBack", { uri: idBack, name: "id_back.jpg", type: "image/jpeg" });
        // @ts-ignore
        formData.append("selfie", { uri: selfie, name: "selfie.jpg", type: "image/jpeg" });
        await Api.uploadDocuments(formData);
        console.log("[Onboarding] Document upload successful.");
      }
    } catch (apiError) {
      console.error("[Onboarding] API Error:", apiError);
      setLoading(false);
      Alert.alert("Submission Failed", apiError instanceof Error ? apiError.message : "An error occurred while saving your profile.");
      return;
    }

    try {
      // 3. Update Global Auth State (Mark onboarding as complete)
      console.log("[Onboarding] Updating global auth state (isFirstLogin -> false)...");
      await updateUser({ isFirstLogin: false });

      // 4. Update CircleTrust local state for the preview
      console.log("[Onboarding] Syncing local CircleTrust state...");
      updateProfile({ 
        firstName: user.name?.split(" ")[0] || "Member", 
        city: user.city || "Nearby", 
        bio: shortIntro, 
        gender: user.gender 
      });
      updatePreferences({ 
        backgrounds,
        customBackground,
        interests, 
        meetupVibes, 
        goals, 
        availability, 
        distanceRange, 
        meetupComfort 
      });
      setVerificationStatus(idFront ? "Pending review" : "Verified");

      // 5. Final Redirection
      console.log("[Onboarding] Navigating to profile tab...");
      router.replace("/profile");
    } catch (stateError) {
      console.error("[Onboarding] State Update Error:", stateError);
      Alert.alert("Error", "Your data was saved but we couldn't redirect you. Please try restarting the app.");
    } finally {
      setLoading(false);
      console.log("[Onboarding] Process complete.");
    }
  };

  const renderStep1 = () => (
    <ScrollView className="flex-1 px-6 pt-4">
      <View className="mb-6">
        <Text className="text-2xl font-bold text-white mb-1">Your background</Text>
        <Text className="text-muted">Choose the areas that best match your day-to-day world.</Text>
      </View>

      <View className="flex-row flex-wrap gap-2 mb-4">
        {backgroundOptions.map((opt) => (
          <SelectionChip 
            key={opt}
            label={opt}
            selected={backgrounds.includes(opt)}
            onPress={() => toggleItem(backgrounds, setBackgrounds, opt)}
          />
        ))}
      </View>

      <View className="mb-6 mt-4">
        <Text className="text-2xl font-bold text-white mb-1">Introduction</Text>
        <Text className="text-muted">Tell us a bit about yourself to help with better matching.</Text>
      </View>

      <View className="mb-8">
        <InputItem 
          icon={<Smile size={20} color="#8B5CF6" />} 
          label="Short intro" 
          value={shortIntro} 
          onChange={setShortIntro} 
          placeholder="A quick sentence about yourself..."
        />
      </View>

      <View className="mb-6 mt-4">
        <Text className="text-2xl font-bold text-white mb-1">What you enjoy</Text>
        <Text className="text-muted">Choose activities and interests you’d genuinely enjoy doing with others.</Text>
      </View>

      <View className="flex-row flex-wrap gap-2 mb-8">
        {interestOptions.map((opt) => (
          <SelectionChip 
            key={opt}
            label={opt}
            emoji={INTEREST_EMOJIS[opt]}
            selected={interests.includes(opt)}
            onPress={() => toggleItem(interests, setInterests, opt)}
          />
        ))}
      </View>

      <View className="flex-row gap-4 mb-10">
        <TouchableOpacity 
          onPress={handleNextStep}
          className="flex-1 bg-primary py-4 rounded-2xl items-center flex-row justify-center shadow-lg shadow-purple-900"
        >
          <Text className="text-white font-bold text-lg mr-2">Continue</Text>
          <ChevronRight size={20} color="white" />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderStep3 = () => (
    <ScrollView className="flex-1 px-6 pt-4">
      <View className="mb-6">
        <Text className="text-2xl font-bold text-white mb-1">Preferred meetup vibe</Text>
        <Text className="text-muted">How do you prefer to spend time with your circle?</Text>
      </View>

      <View className="flex-row flex-wrap gap-2 mb-8">
        {meetupVibeOptions.map((opt) => (
          <SelectionChip 
            key={opt}
            label={opt}
            selected={meetupVibes.includes(opt)}
            onPress={() => toggleItem(meetupVibes, setMeetupVibes, opt)}
          />
        ))}
      </View>

      <View className="mb-6">
        <Text className="text-2xl font-bold text-white mb-1">Circle goals</Text>
        <Text className="text-muted">What are you hoping to build through your circle?</Text>
      </View>

      <View className="flex-row flex-wrap gap-2 mb-8">
        {goalOptions.map((opt) => (
          <SelectionChip 
            key={opt}
            label={opt}
            selected={goals.includes(opt)}
            onPress={() => toggleItem(goals, setGoals, opt)}
          />
        ))}
      </View>

      <View className="mb-6">
        <Text className="text-2xl font-bold text-white mb-1">Availability</Text>
        <Text className="text-muted">When are you most likely to meet up?</Text>
      </View>

      <View className="flex-row flex-wrap gap-2 mb-8">
        {availabilityOptions.map((opt) => (
          <SelectionChip 
            key={opt}
            label={opt}
            selected={availability.includes(opt)}
            onPress={() => toggleItem(availability, setAvailability, opt)}
          />
        ))}
      </View>

      <View className="flex-row gap-4 mb-10">
        <TouchableOpacity 
          onPress={handleBackStep}
          className="flex-1 bg-purple-900/40 border-purple-500/30"
        >
          <Text className="text-muted font-bold text-lg">Back</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={handleNextStep}
          className="flex-[2] bg-primary py-4 rounded-2xl items-center flex-row justify-center shadow-lg shadow-purple-900"
        >
          <Text className="text-white font-bold text-lg mr-2">Continue</Text>
          <ChevronRight size={20} color="white" />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderStep4 = () => (
    <ScrollView className="flex-1 px-6 pt-4">
      <View className="mb-6">
        <Text className="text-2xl font-bold text-white mb-1">Circle preferences</Text>
        <Text className="text-muted">You control how far your circle can expand.</Text>
      </View>

      <Text className="text-white font-semibold mb-3">Distance comfort</Text>
      <View className="flex-row flex-wrap gap-2 mb-8">
        {distanceOptions.map((opt) => (
          <SelectionChip 
            key={opt}
            label={opt}
            selected={distanceRange === opt}
            onPress={() => setDistanceRange(opt)}
          />
        ))}
      </View>

      <View className="mb-6">
        <Text className="text-2xl font-bold text-white mb-1">First meetup comfort</Text>
        <Text className="text-muted">Your comfort preferences help create safer and more natural first meetups.</Text>
      </View>

      <View className="flex-row flex-wrap gap-2 mb-8">
        {meetupComfortOptions.map((opt) => (
          <SelectionChip 
            key={opt}
            label={opt}
            selected={meetupComfort === opt}
            onPress={() => setMeetupComfort(opt)}
          />
        ))}
      </View>

      <View className="mb-6">
        <Text className="text-2xl font-bold text-white mb-1">Identity Verification</Text>
        <Text className="text-muted">To ensure everyone's safety, we verify the identity of our members.</Text>
      </View>

      <View className="space-y-4 mb-10">
        <UploadZone label="Identity Document (Front)" uri={idFront} onPress={() => pickImage("front")} />
        <UploadZone label="Identity Document (Back)" uri={idBack} onPress={() => pickImage("back")} />
        <UploadZone label="Selfie with ID" uri={selfie} onPress={() => pickImage("selfie")} hint="Hold your ID next to your face" />
      </View>

      <View className="flex-row gap-4 mb-10">
        <TouchableOpacity 
          onPress={handleBackStep}
          className="flex-1 bg-purple-900/40 border-purple-500/30"
        >
          <Text className="text-muted font-bold text-lg">Back</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={handleSubmit}
          disabled={loading}
          className={`flex-[2] py-4 rounded-2xl items-center shadow-lg ${loading ? "bg-muted" : "bg-primary shadow-primary/20"}`}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-background font-bold text-lg">Submit my application</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  return (
    <View className="flex-1 bg-[#0B0714]">
      {/* Progress Bar */}
      <View className="px-6 pt-12 pb-4">
        <View className="flex-row justify-between items-center mb-2">
          <Text className="text-primary font-bold tracking-widest uppercase">Step {step}/3</Text>
          <Text className="text-textMuted text-xs font-bold uppercase tracking-widest">
            {step === 1 ? "Interests" : step === 2 ? "Preferences" : "Verification"}
          </Text>
        </View>
        <View className="h-1.5 bg-white/[0.03] rounded-full overflow-hidden border border-white/5">
          <View 
            className="h-full bg-primary shadow-lg shadow-primary/30" 
            style={{ width: `${(step / 3) * 100}%` }} 
          />
        </View>
      </View>

      {step === 1 && renderStep1()}
      {step === 2 && renderStep3()}
      {step === 3 && renderStep4()}
    </View>
  );
}

function InputItem({ icon, label, value, onChange, placeholder, helperText, keyboardType = "default" }) {
  return (
    <View>
      <Text className="text-muted text-sm mb-2 ml-1 font-medium">{label}</Text>
      <View className="flex-row items-center bg-white/[0.02] border border-white/5 rounded-2xl px-5 py-5">
        <View className="mr-3">{icon}</View>
        <TextInput
          placeholder={placeholder || label}
          placeholderTextColor="#8B839C"
          value={value}
          onChangeText={onChange}
          keyboardType={keyboardType}
          className="flex-1 text-white font-medium"
        />
      </View>
      {helperText && <Text className="text-gray-500 text-[10px] mt-1 ml-1 leading-tight">{helperText}</Text>}
    </View>
  );
}

function SelectionChip({ label, emoji, selected, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className={`flex-row items-center px-4 py-3 rounded-xl border ${
        selected ? "bg-primary border-purple-500" : "bg-purple-900/30 border-purple-500/20"
      }`}
    >
      {emoji && <Text className="mr-2 text-lg">{emoji}</Text>}
      <Text className={`font-semibold ${selected ? "text-white" : "text-muted"}`}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function UploadZone({ label, uri, onPress, hint }) {
  return (
    <View>
      <Text className="text-muted text-sm mb-2 ml-1 font-medium">{label}</Text>
      <TouchableOpacity 
        onPress={onPress}
        className={`w-full h-48 rounded-2xl border-2 border-dashed items-center justify-center overflow-hidden ${
          uri ? "border-purple-600 bg-purple-900/10" : "border-gray-800 bg-gray-900/30"
        }`}
      >
        {uri ? (
          <View className="w-full h-full">
            <Image source={uri} className="w-full h-full" contentFit="cover" />
            <View className="absolute inset-0 bg-black/40 items-center justify-center">
              <Camera size={32} color="white" />
              <Text className="text-white font-bold mt-2">Edit</Text>
            </View>
          </View>
        ) : (
          <View className="items-center px-6">
            <UploadCloud size={40} color="#6b7280" />
            <Text className="text-muted font-bold mt-3 text-center">Tap to upload</Text>
            {hint && <Text className="text-gray-600 text-xs mt-1 text-center">{hint}</Text>}
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}
