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
  UploadCloud 
} from "lucide-react-native";
import { useAuth } from "../hooks/use-auth";
import * as Api from "../lib/_core/api";
import { interestOptions, ageRangeOptions } from "../lib/circletrust-demo";

const INTEREST_EMOJIS = {
  Sports: "⚽",
  Dance: "💃",
  Prayer: "🙏",
  Study: "📚",
  Walking: "🚶",
  Books: "📖",
  Volunteer: "🤝",
  Coffee: "☕",
  Cooking: "🍳",
  Parenting: "👪",
};

export default function OnboardingScreen() {
  const router = useRouter();
  const { user, updateUser } = useAuth();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Step 1 State
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [city, setCity] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [ageRange, setAgeRange] = useState("");
  const [interest, setInterest] = useState("");

  // Step 2 State
  const [idFront, setIdFront] = useState(null);
  const [idBack, setIdBack] = useState(null);
  const [selfie, setSelfie] = useState(null);

  useEffect(() => {
    if (user) {
      const names = (user.name || "").split(" ");
      setFirstName(names[0] || "");
      setLastName(names.slice(1).join(" ") || "");
      setCity(user.city || "");
    }
  }, [user]);

  const handleNextStep = () => {
    if (!firstName || !lastName || !city || !phoneNumber || !ageRange || !interest) {
      Alert.alert("Champs manquants", "Veuillez remplir tous les champs avant de continuer.");
      return;
    }
    setStep(2);
  };

  const pickImage = async (type) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission refusée", "Nous avons besoin d'accéder à vos photos pour uploader vos documents.");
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
    if (!idFront || !idBack || !selfie) {
      Alert.alert("Documents manquants", "Veuillez uploader les 3 documents requis.");
      return;
    }

    setLoading(true);
    try {
      // 1. Update Profile
      await Api.updateUserProfile({
        firstName,
        lastName,
        city,
        phoneNumber,
        ageRange,
        interest,
      });

      // 2. Upload Documents
      const formData = new FormData();
      formData.append("idFront", { uri: idFront, name: "id_front.jpg", type: "image/jpeg" });
      formData.append("idBack", { uri: idBack, name: "id_back.jpg", type: "image/jpeg" });
      formData.append("selfie", { uri: selfie, name: "selfie.jpg", type: "image/jpeg" });
      
      await Api.uploadDocuments(formData);

      // 3. Update Local Auth State
      await updateUser({ isFirstLogin: false });

      // 4. Navigate
      router.replace("/pending-validation");
    } catch (error) {
      console.error("Onboarding submission failed:", error);
      Alert.alert("Erreur", "Une erreur est survenue lors de la soumission de votre dossier. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <ScrollView className="flex-1 px-6 pt-4">
      <View className="mb-6">
        <Text className="text-2xl font-bold text-white mb-2">Complétez votre profil</Text>
        <Text className="text-gray-400">Ces informations nous aident à vous connecter avec les bonnes personnes.</Text>
      </View>

      {/* Inputs */}
      <View className="space-y-4 mb-6">
        <InputItem 
          icon={<User size={20} color="#9333ea" />} 
          label="Prénom" 
          value={firstName} 
          onChange={setFirstName} 
        />
        <InputItem 
          icon={<User size={20} color="#9333ea" />} 
          label="Nom" 
          value={lastName} 
          onChange={setLastName} 
        />
        <InputItem 
          icon={<MapPin size={20} color="#9333ea" />} 
          label="Ville" 
          value={city} 
          onChange={setCity} 
        />
        <InputItem 
          icon={<Phone size={20} color="#9333ea" />} 
          label="Numéro de téléphone" 
          value={phoneNumber} 
          onChange={setPhoneNumber} 
          keyboardType="phone-pad"
        />
      </View>

      {/* Age Range */}
      <Text className="text-white font-semibold mb-3">Votre tranche d'âge</Text>
      <View className="flex-row flex-wrap gap-2 mb-6">
        {ageRangeOptions.map((option) => (
          <TouchableOpacity
            key={option}
            onPress={() => setAgeRange(option)}
            className={`px-4 py-2 rounded-full border ${
              ageRange === option ? "bg-purple-700 border-purple-500" : "bg-gray-800 border-gray-700"
            }`}
          >
            <Text className={`font-medium ${ageRange === option ? "text-white" : "text-gray-400"}`}>
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Interests */}
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-white font-semibold">Centre d'intérêt principal</Text>
        <View className="bg-purple-900/50 px-2 py-1 rounded border border-purple-500/30">
          <Text className="text-purple-300 text-[10px] font-bold">GRATUIT · 1 MAX</Text>
        </View>
      </View>
      
      <View className="flex-row flex-wrap gap-3 mb-8">
        {interestOptions.map((opt) => (
          <TouchableOpacity
            key={opt}
            onPress={() => setInterest(opt)}
            className={`flex-row items-center px-4 py-3 rounded-xl border ${
              interest === opt ? "bg-purple-700 border-purple-500" : "bg-gray-800 border-gray-700"
            }`}
          >
            <Text className="mr-2 text-lg">{INTEREST_EMOJIS[opt] || "✨"}</Text>
            <Text className={`font-semibold ${interest === opt ? "text-white" : "text-gray-400"}`}>
              {opt}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity 
        onPress={handleNextStep}
        className="bg-purple-700 py-4 rounded-2xl items-center flex-row justify-center mb-10 shadow-lg shadow-purple-900"
      >
        <Text className="text-white font-bold text-lg mr-2">Continuer</Text>
        <ChevronRight size={20} color="white" />
      </TouchableOpacity>
    </ScrollView>
  );

  const renderStep2 = () => (
    <ScrollView className="flex-1 px-6 pt-4">
      <View className="mb-6">
        <Text className="text-2xl font-bold text-white mb-2">Vérification d'identité</Text>
        <Text className="text-gray-400">Pour garantir la sécurité de tous, nous vérifions l'identité de nos membres.</Text>
      </View>

      <View className="space-y-4 mb-10">
        <UploadZone 
          label="Pièce d'identité (Recto)" 
          uri={idFront} 
          onPress={() => pickImage("front")} 
        />
        <UploadZone 
          label="Pièce d'identité (Verso)" 
          uri={idBack} 
          onPress={() => pickImage("back")} 
        />
        <UploadZone 
          label="Selfie avec la pièce" 
          uri={selfie} 
          onPress={() => pickImage("selfie")} 
          hint="Tenez votre pièce à côté de votre visage"
        />
      </View>

      <TouchableOpacity 
        onPress={handleSubmit}
        disabled={loading}
        className={`py-4 rounded-2xl items-center shadow-lg mb-10 ${loading ? "bg-gray-700" : "bg-purple-700 shadow-purple-900"}`}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text className="text-white font-bold text-lg">Soumettre mon dossier</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );

  return (
    <View className="flex-1 bg-[#0a051a]">
      {/* Progress Bar */}
      <View className="px-6 pt-12 pb-4">
        <View className="flex-row justify-between items-center mb-2">
          <Text className="text-purple-400 font-bold">Étape {step}/2</Text>
          <Text className="text-gray-500 text-sm">{step === 1 ? "Profil" : "Vérification"}</Text>
        </View>
        <View className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
          <View 
            className="h-full bg-purple-600" 
            style={{ width: step === 1 ? "50%" : "100%" }} 
          />
        </View>
      </View>

      {step === 1 ? renderStep1() : renderStep2()}
    </View>
  );
}

function InputItem({ icon, label, value, onChange, keyboardType = "default" }) {
  return (
    <View>
      <Text className="text-gray-400 text-sm mb-2 ml-1 font-medium">{label}</Text>
      <View className="flex-row items-center bg-gray-900/50 border border-gray-800 rounded-2xl px-4 py-4">
        <View className="mr-3">{icon}</View>
        <TextInput
          placeholder={label}
          placeholderTextColor="#4b5563"
          value={value}
          onChangeText={onChange}
          keyboardType={keyboardType}
          className="flex-1 text-white font-medium"
        />
      </View>
    </View>
  );
}

function UploadZone({ label, uri, onPress, hint }) {
  return (
    <View>
      <Text className="text-gray-400 text-sm mb-2 ml-1 font-medium">{label}</Text>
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
              <Text className="text-white font-bold mt-2">Modifier</Text>
            </View>
          </View>
        ) : (
          <View className="items-center px-6">
            <UploadCloud size={40} color="#6b7280" />
            <Text className="text-gray-400 font-bold mt-3 text-center">Appuyez pour uploader</Text>
            {hint && <Text className="text-gray-600 text-xs mt-1 text-center">{hint}</Text>}
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}
