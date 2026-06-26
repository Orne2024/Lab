import { useState, useMemo } from "react";
import { 
  View, 
  Text, 
  TouchableOpacity, 
  FlatList, 
  TextInput, 
  ActivityIndicator,
  ScrollView,
  Modal,
  Platform
} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { 
  ArrowLeft, 
  Search, 
  User as UserIcon, 
  ShieldCheck, 
  MapPin, 
  Calendar, 
  FileText, 
  Briefcase, 
  Clock, 
  X,
  AlertCircle
} from "lucide-react-native";
import { Image } from "expo-image";

export default function AdminScreen() {
  const { user: authUser, loading: authLoading } = useAuth();
  const router = useRouter();

  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive" | "incomplete">("all");
  const [selectedUser, setSelectedUser] = useState<any | null>(null);

  const { data: users = [], isLoading: usersLoading, refetch } = trpc.admin.listUsers.useQuery(undefined, {
    enabled: !!authUser && authUser.role === "admin",
  });

  const toggleActiveMutation = trpc.admin.toggleUserActive.useMutation({
    onSuccess: () => {
      refetch();
    },
    onError: (err) => {
      alert(err.message || "Une erreur est survenue lors de la mise à jour du statut.");
    }
  });

  // Calculate status for a user
  const getUserStatus = (user: any) => {
    if (!user.isActive) {
      return "inactive";
    }
    const isProfileComplete = user.profile?.onboardingComplete === true;
    if (!isProfileComplete) {
      return "incomplete";
    }
    return "active";
  };

  const getStatusBadge = (status: "active" | "inactive" | "incomplete") => {
    switch (status) {
      case "active":
        return (
          <View className="bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
            <Text className="text-emerald-400 text-xs font-bold">Actif</Text>
          </View>
        );
      case "inactive":
        return (
          <View className="bg-rose-500/10 border border-rose-500/20 px-3 py-1 rounded-full">
            <Text className="text-rose-400 text-xs font-bold">Inactif</Text>
          </View>
        );
      case "incomplete":
        return (
          <View className="bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full">
            <Text className="text-amber-400 text-xs font-bold">Profil incomplet</Text>
          </View>
        );
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const status = getUserStatus(u);
      const nameMatch = (u.name || "").toLowerCase().includes(searchText.toLowerCase());
      const emailMatch = (u.email || "").toLowerCase().includes(searchText.toLowerCase());
      const matchesSearch = nameMatch || emailMatch;

      if (statusFilter === "all") return matchesSearch;
      return matchesSearch && status === statusFilter;
    });
  }, [users, searchText, statusFilter]);

  const handleToggleActive = (userId: number, currentActive: boolean) => {
    toggleActiveMutation.mutate({ userId, isActive: !currentActive });
  };

  if (authLoading) {
    return (
      <ScreenContainer className="bg-[#0B0714] items-center justify-center">
        <ActivityIndicator size="large" color="#8B5CF6" />
      </ScreenContainer>
    );
  }

  if (!authUser || authUser.role !== "admin") {
    return (
      <ScreenContainer className="bg-[#0B0714] items-center justify-center p-6">
        <AlertCircle size={48} color="#EF4444" className="mb-4" />
        <Text className="text-xl font-bold text-white text-center mb-2">Accès Refusé</Text>
        <Text className="text-muted text-center mb-6">Cette interface est réservée aux administrateurs authentifiés.</Text>
        <TouchableOpacity 
          className="bg-primary px-6 py-3 rounded-xl"
          onPress={() => router.replace("/landing")}
        >
          <Text className="font-bold text-background">Retour</Text>
        </TouchableOpacity>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="bg-[#0B0714]">
      {/* Header */}
      <View className="flex-row items-center px-6 pt-4 pb-3 border-b border-white/5 bg-[#140E24]">
        <TouchableOpacity 
          onPress={() => router.back()}
          className="h-10 w-10 bg-white/[0.03] rounded-xl items-center justify-center border border-white/5 mr-4"
        >
          <ArrowLeft size={20} color="white" />
        </TouchableOpacity>
        <View>
          <Text className="text-2xl font-bold text-white">Gestion Utilisateurs</Text>
          <Text className="text-xs text-muted">Admin PanelCircleTrust</Text>
        </View>
        <View className="ml-auto bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-xl">
          <Text className="text-primary font-bold text-xs">{users.length} Inscrits</Text>
        </View>
      </View>

      {/* Search & Filters */}
      <View className="p-5 gap-4 bg-[#140E24]/50 border-b border-white/5">
        <View className="flex-row items-center bg-[#1D1630] border border-white/10 rounded-2xl px-4 py-1.5">
          <Search size={18} color="#8B5CF6" />
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Rechercher par nom ou email..."
            placeholderTextColor="#8B839C"
            className="flex-1 ml-3 text-white h-11 font-medium"
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
          {(["all", "active", "inactive", "incomplete"] as const).map((filter) => {
            const label = {
              all: "Tous",
              active: "Actifs",
              inactive: "Inactifs",
              incomplete: "Incomplets",
            }[filter];
            const isSelected = statusFilter === filter;
            return (
              <TouchableOpacity
                key={filter}
                onPress={() => setStatusFilter(filter)}
                className={`px-4 py-2 rounded-full border mr-2.5 ${
                  isSelected 
                    ? "bg-primary/20 border-primary" 
                    : "bg-white/[0.03] border-white/10"
                }`}
              >
                <Text className={`font-semibold text-xs ${isSelected ? "text-primary" : "text-muted"}`}>
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Users List */}
      {usersLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#8B5CF6" />
        </View>
      ) : (
        <FlatList
          data={filteredUsers}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ padding: 20, paddingBottom: 100, gap: 14 }}
          ListEmptyComponent={
            <View className="py-20 items-center justify-center">
              <UserIcon size={40} color="#8B839C" className="mb-2" />
              <Text className="text-white font-medium text-center">Aucun utilisateur trouvé</Text>
            </View>
          }
          renderItem={({ item }) => {
            const status = getUserStatus(item);
            const isComplete = item.profile?.onboardingComplete === true;
            return (
              <View className="bg-cardSecondary/60 rounded-3xl p-5 border border-white/5 gap-4">
                <View className="flex-row items-center gap-4">
                  <View className="h-12 w-12 rounded-2xl bg-primary/10 items-center justify-center border border-primary/20">
                    {item.profile?.avatar ? (
                      <Image source={item.profile.avatar} className="w-full h-full rounded-2xl" />
                    ) : (
                      <UserIcon size={24} color="#8B5CF6" />
                    )}
                  </View>
                  <View className="flex-1">
                    <Text className="text-white font-bold text-base" numberOfLines={1}>
                      {item.name || "Sans nom"}
                    </Text>
                    <Text className="text-muted text-xs mt-0.5" numberOfLines={1}>
                      {item.email}
                    </Text>
                  </View>
                  <View>{getStatusBadge(status)}</View>
                </View>

                {/* Actions row */}
                <View className="flex-row gap-2.5 border-t border-white/[0.04] pt-4 mt-1">
                  <TouchableOpacity
                    onPress={() => setSelectedUser(item)}
                    className="flex-1 bg-white/[0.04] border border-white/10 py-3 rounded-2xl items-center"
                  >
                    <Text className="text-white text-xs font-bold">Voir profil</Text>
                  </TouchableOpacity>

                  {status === "active" ? (
                    <TouchableOpacity
                      onPress={() => handleToggleActive(item.id, true)}
                      disabled={toggleActiveMutation.isPending}
                      className="flex-1 bg-rose-500/10 border border-rose-500/20 py-3 rounded-2xl items-center"
                    >
                      <Text className="text-rose-400 text-xs font-bold">Désactiver</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      onPress={() => handleToggleActive(item.id, false)}
                      disabled={!isComplete || toggleActiveMutation.isPending}
                      className={`flex-1 py-3 rounded-2xl items-center border ${
                        isComplete 
                          ? "bg-primary border-primary" 
                          : "bg-white/[0.01] border-white/5 opacity-40"
                      }`}
                    >
                      <Text className={`text-xs font-bold ${isComplete ? "text-background" : "text-muted"}`}>
                        Activer
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          }}
        />
      )}

      {/* Profile Detail Modal */}
      <Modal
        visible={selectedUser !== null}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSelectedUser(null)}
      >
        <View className="flex-1 bg-black/60 justify-end">
          <View className="bg-[#140E24] rounded-t-[40px] max-h-[85%] border-t border-white/10 shadow-2xl">
            {/* Header */}
            <View className="flex-row justify-between items-center px-6 py-5 border-b border-white/5">
              <Text className="text-lg font-bold text-white">Profil Complet</Text>
              <TouchableOpacity 
                onPress={() => setSelectedUser(null)}
                className="h-8 w-8 bg-white/5 rounded-full items-center justify-center border border-white/10"
              >
                <X size={16} color="white" />
              </TouchableOpacity>
            </View>

            {selectedUser && (
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 24, gap: 20 }}>
                {/* Identity header */}
                <View className="flex-row items-center gap-5 bg-white/[0.02] p-5 rounded-3xl border border-white/5">
                  <View className="h-20 w-20 rounded-full bg-primary/10 items-center justify-center border border-primary/20">
                    {selectedUser.profile?.avatar ? (
                      <Image source={selectedUser.profile.avatar} className="w-full h-full rounded-full" />
                    ) : (
                      <UserIcon size={36} color="#8B5CF6" />
                    )}
                  </View>
                  <View className="flex-1">
                    <Text className="text-xl font-bold text-white">{selectedUser.name || "Sans nom"}</Text>
                    <Text className="text-muted text-sm mt-0.5">{selectedUser.email}</Text>
                    <View className="flex-row items-center gap-1.5 mt-2.5">
                      <ShieldCheck size={16} color="#8B5CF6" />
                      <Text className="text-xs font-bold text-primary">
                        Rôle: {selectedUser.role}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Status and Verification */}
                <View className="bg-white/[0.02] p-5 rounded-3xl border border-white/5 gap-3">
                  <View className="flex-row justify-between">
                    <Text className="text-muted text-xs">Statut du Compte</Text>
                    <Text className="text-white text-xs font-bold uppercase">
                      {selectedUser.isActive ? "Activé" : "Désactivé"}
                    </Text>
                  </View>
                  <View className="flex-row justify-between">
                    <Text className="text-muted text-xs">Vérification d'Identité</Text>
                    <Text className="text-white text-xs font-bold uppercase">
                      {selectedUser.verification?.status || "Non démarré"}
                    </Text>
                  </View>
                </View>

                {/* Profile fields if complete */}
                {selectedUser.profile ? (
                  <View className="gap-5">
                    {/* General Bio */}
                    <View className="gap-2">
                      <Text className="text-xs text-textMuted uppercase font-bold tracking-widest">Introduction / Bio</Text>
                      <View className="bg-white/[0.02] p-4 rounded-2xl border border-white/5">
                        <Text className="text-white text-sm leading-5">{selectedUser.profile.bio || "Pas de description"}</Text>
                      </View>
                    </View>

                    {/* Metadata */}
                    <View className="flex-row gap-4">
                      <View className="flex-1 bg-white/[0.02] p-4 rounded-2xl border border-white/5 items-center gap-1">
                        <Calendar size={18} color="#8B5CF6" />
                        <Text className="text-[10px] text-textMuted font-bold mt-1">Tranche d'âge</Text>
                        <Text className="text-white text-xs font-bold mt-0.5">{selectedUser.profile.ageRange || "Non spécifié"}</Text>
                      </View>
                      <View className="flex-1 bg-white/[0.02] p-4 rounded-2xl border border-white/5 items-center gap-1">
                        <MapPin size={18} color="#8B5CF6" />
                        <Text className="text-[10px] text-textMuted font-bold mt-1">Ville</Text>
                        <Text className="text-white text-xs font-bold mt-0.5">{selectedUser.city || selectedUser.profile.city || "Non spécifiée"}</Text>
                      </View>
                    </View>

                    {/* Lists of tags */}
                    <View className="gap-4 bg-white/[0.02] p-5 rounded-3xl border border-white/5">
                      <TagSection title="Centres d'intérêt" tags={selectedUser.profile.interests} />
                      <TagSection title="Objectifs de cercle" tags={selectedUser.profile.goals} />
                      <TagSection title="Background" tags={selectedUser.profile.backgrounds} />
                      <TagSection title="Disponibilité" tags={selectedUser.profile.availability} />
                    </View>

                    {/* Document Uploads info */}
                    {selectedUser.verification && (
                      <View className="gap-3">
                        <Text className="text-xs text-textMuted uppercase font-bold tracking-widest">Documents de vérification</Text>
                        <View className="bg-white/[0.02] p-5 rounded-3xl border border-white/5 gap-4">
                          <View className="gap-1.5">
                            <Text className="text-white font-bold text-xs">Selfie</Text>
                            {selectedUser.verification.selfieKey ? (
                              <View className="h-32 w-32 rounded-xl bg-black/40 overflow-hidden border border-white/10">
                                <Image 
                                  source={`/api/storage/file/${selectedUser.verification.selfieKey}`} 
                                  className="w-full h-full"
                                  contentFit="cover"
                                />
                              </View>
                            ) : (
                              <Text className="text-muted text-xs">Aucun selfie téléchargé</Text>
                            )}
                          </View>
                          <View className="gap-1.5 border-t border-white/[0.04] pt-3">
                            <Text className="text-white font-bold text-xs">Pièce d'identité (Recto)</Text>
                            {selectedUser.verification.idDocumentKey ? (
                              <View className="h-32 w-full rounded-xl bg-black/40 overflow-hidden border border-white/10">
                                <Image 
                                  source={`/api/storage/file/${selectedUser.verification.idDocumentKey}`} 
                                  className="w-full h-full"
                                  contentFit="contain"
                                />
                              </View>
                            ) : (
                              <Text className="text-muted text-xs">Aucun document recto téléchargé</Text>
                            )}
                          </View>
                          <View className="gap-1.5 border-t border-white/[0.04] pt-3">
                            <Text className="text-white font-bold text-xs">Pièce d'identité (Verso)</Text>
                            {selectedUser.verification.idDocumentBackKey ? (
                              <View className="h-32 w-full rounded-xl bg-black/40 overflow-hidden border border-white/10">
                                <Image 
                                  source={`/api/storage/file/${selectedUser.verification.idDocumentBackKey}`} 
                                  className="w-full h-full"
                                  contentFit="contain"
                                />
                              </View>
                            ) : (
                              <Text className="text-muted text-xs">Aucun document verso téléchargé</Text>
                            )}
                          </View>
                        </View>
                      </View>
                    )}
                  </View>
                ) : (
                  <View className="py-10 bg-white/[0.01] rounded-3xl border border-white/5 items-center justify-center p-6 gap-2">
                    <AlertCircle size={28} color="#D97706" />
                    <Text className="text-white font-bold text-center">Profil non complété</Text>
                    <Text className="text-muted text-xs text-center">Cet utilisateur s'est inscrit mais n'a pas encore passé les étapes de l'onboarding.</Text>
                  </View>
                )}
                <View className="h-10" />
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

function TagSection({ title, tags = [] }: { title: string; tags: string[] }) {
  if (!tags || tags.length === 0) return null;
  return (
    <View className="gap-1.5">
      <Text className="text-muted text-[10px] font-bold uppercase tracking-wide">{title}</Text>
      <View className="flex-row flex-wrap gap-1.5 mt-1">
        {tags.map((tag) => (
          <View key={tag} className="bg-primary/10 border border-primary/20 px-2.5 py-1 rounded-lg">
            <Text className="text-primary text-[10px] font-semibold">{tag}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
