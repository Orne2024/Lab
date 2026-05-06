import React from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Clock, ShieldCheck, ArrowRight, MessageSquare } from "lucide-react-native";
import { ScreenContainer } from "@/components/screen-container";
import { Image } from "expo-image";

export default function PendingValidationScreen() {
  const router = useRouter();

  return (
    <ScreenContainer edges={["top", "bottom"]} className="bg-[#0a051a]">
      <ScrollView 
        className="flex-1" 
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}
      >
        <View className="items-center">
          {/* Status Illustration/Icon */}
          <View className="mb-10 items-center justify-center">
            <View className="h-32 w-32 rounded-full bg-purple-900/30 items-center justify-center border border-purple-500/30">
              <Clock size={64} color="#a855f7" />
            </View>
            <View className="absolute -bottom-2 -right-2 h-12 w-12 rounded-full bg-purple-700 items-center justify-center border-4 border-[#0a051a]">
              <ShieldCheck size={24} color="white" />
            </View>
          </View>

          {/* Text Content */}
          <Text className="text-3xl font-extrabold text-white text-center mb-4">
            Dossier en cours d'examen
          </Text>
          
          <Text className="text-lg text-gray-400 text-center mb-10 leading-6">
            Pour garantir la sécurité et la qualité de nos cercles, chaque profil est vérifié manuellement par notre équipe.
          </Text>

          <View className="w-full bg-gray-900/50 rounded-3xl p-6 border border-gray-800 mb-10">
            <View className="flex-row items-center mb-4">
              <View className="h-8 w-8 rounded-full bg-green-900/30 items-center justify-center mr-3">
                <ShieldCheck size={18} color="#22c55e" />
              </View>
              <Text className="text-white font-semibold">Vérification privée</Text>
            </View>
            <Text className="text-gray-400 text-sm leading-5">
              Vos documents d'identité sont utilisés uniquement pour la validation et ne sont jamais partagés avec les autres membres.
            </Text>
          </View>

          <View className="w-full space-y-4">
            <TouchableOpacity 
              onPress={() => router.replace("/(tabs)")}
              className="w-full bg-purple-700 py-5 rounded-2xl items-center flex-row justify-center shadow-lg shadow-purple-900"
            >
              <Text className="text-white font-bold text-lg mr-2">Accéder à l'accueil</Text>
              <ArrowRight size={20} color="white" />
            </TouchableOpacity>

            <TouchableOpacity 
              className="w-full py-4 items-center flex-row justify-center"
            >
              <MessageSquare size={18} color="#9ca3af" className="mr-2" />
              <Text className="text-gray-400 font-medium">Contacter le support</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer info */}
        <View className="mt-12 items-center">
          <Text className="text-gray-600 text-xs text-center">
            Temps de réponse moyen : moins de 24 heures.{"\n"}
            Vous recevrez une notification push dès que votre profil sera validé.
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
