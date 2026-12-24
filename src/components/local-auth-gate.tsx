import { Ionicons } from "@expo/vector-icons";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { PropsWithChildren } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  createLocalAccount,
  getLocalAuthState,
  signInLocalAccount,
  signOutLocalAccount,
  type LocalProfile,
} from "@/service/local-auth.service";

type AuthContextValue = {
  profile: LocalProfile;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

export function useLocalAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useLocalAuth must be used inside LocalAuthGate.");
  }
  return context;
}

export function LocalAuthGate({ children }: PropsWithChildren) {
  const [profile, setProfile] = useState<LocalProfile | null>(null);
  const [hasAccount, setHasAccount] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const refreshProfile = useCallback(async () => {
    const state = await getLocalAuthState();
    setProfile(state.profile);
    setHasAccount(state.hasAccount);
    setLoadError(null);
  }, []);

  const signOut = useCallback(async () => {
    await signOutLocalAccount();
    setProfile(null);
    setHasAccount(true);
  }, []);

  useEffect(() => {
    let active = true;

    getLocalAuthState()
      .then((state) => {
        if (active) {
          setProfile(state.profile);
          setHasAccount(state.hasAccount);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(getErrorMessage(error));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator color="#0f766e" />
        <Text className="mt-3 text-sm text-slate-600">Opening your profile…</Text>
      </View>
    );
  }

  if (loadError) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 px-6">
        <Text className="text-center text-lg font-bold text-red-700">
          Could not open your local account
        </Text>
        <Text className="mt-2 text-center text-sm text-slate-600">{loadError}</Text>
      </View>
    );
  }

  if (!profile) {
    return (
      <LocalAuthScreen
        hasAccount={hasAccount}
        onAuthenticated={refreshProfile}
      />
    );
  }

  return (
    <AuthContext.Provider value={{ profile, refreshProfile, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

function LocalAuthScreen({
  hasAccount,
  onAuthenticated,
}: {
  hasAccount: boolean;
  onAuthenticated: () => Promise<void>;
}) {
  const [mode, setMode] = useState<"create" | "signIn">(
    hasAccount ? "signIn" : "create"
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isCreating = mode === "create";

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      if (isCreating) {
        if (password !== confirmPassword) {
          throw new Error("The passwords do not match.");
        }
        await createLocalAccount({ name, email, password });
      } else {
        await signInLocalAccount(email, password);
      }
      await onAuthenticated();
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  function changeMode(nextMode: "create" | "signIn") {
    setMode(nextMode);
    setError(null);
    setPassword("");
    setConfirmPassword("");
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            padding: 24,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-8 items-center">
            <View className="h-16 w-16 items-center justify-center rounded-2xl bg-teal-700">
              <Ionicons name="wallet-outline" size={32} color="white" />
            </View>
            <Text className="mt-5 text-3xl font-bold text-slate-900">
              PocketTrack
            </Text>
            <Text className="mt-2 text-center text-base text-slate-500">
              {isCreating
                ? "Create your private local profile"
                : "Sign in to your local profile"}
            </Text>
          </View>

          <View className="rounded-3xl bg-white p-6">
            {isCreating && (
              <>
                <Text className="mb-2 text-sm font-medium text-slate-700">
                  Your name
                </Text>
                <TextInput
                  autoCapitalize="words"
                  className="mb-4 rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-900"
                  maxLength={60}
                  onChangeText={setName}
                  placeholder="Name"
                  placeholderTextColor="#94a3b8"
                  value={name}
                />
              </>
            )}

            <Text className="mb-2 text-sm font-medium text-slate-700">
              Email
            </Text>
            <TextInput
              autoCapitalize="none"
              autoComplete="email"
              className="mb-4 rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-900"
              keyboardType="email-address"
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor="#94a3b8"
              textContentType="emailAddress"
              value={email}
            />

            <Text className="mb-2 text-sm font-medium text-slate-700">
              Password
            </Text>
            <TextInput
              autoCapitalize="none"
              autoComplete={isCreating ? "new-password" : "current-password"}
              className="rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-900"
              onChangeText={setPassword}
              placeholder="At least 8 characters"
              placeholderTextColor="#94a3b8"
              secureTextEntry
              textContentType={isCreating ? "newPassword" : "password"}
              value={password}
            />

            {isCreating && (
              <>
                <Text className="mb-2 mt-4 text-sm font-medium text-slate-700">
                  Confirm password
                </Text>
                <TextInput
                  autoCapitalize="none"
                  className="rounded-xl border border-slate-200 px-4 py-3 text-base text-slate-900"
                  onChangeText={setConfirmPassword}
                  placeholder="Re-enter your password"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry
                  textContentType="newPassword"
                  value={confirmPassword}
                />
              </>
            )}

            {error && (
              <Text className="mt-4 text-sm text-red-700">{error}</Text>
            )}

            <Pressable
              accessibilityRole="button"
              className="mt-6 items-center rounded-xl bg-teal-700 px-5 py-4"
              disabled={busy}
              onPress={() => void submit()}
            >
              <Text className="font-bold text-white">
                {busy
                  ? "Please wait…"
                  : isCreating
                    ? "Create local profile"
                    : "Sign in"}
              </Text>
            </Pressable>

            {!hasAccount && (
              <Pressable
                accessibilityRole="button"
                className="mt-5 items-center"
                disabled={busy}
                onPress={() =>
                  changeMode(isCreating ? "signIn" : "create")
                }
              >
                <Text className="text-sm font-semibold text-teal-700">
                  {isCreating
                    ? "Already set up? Sign in"
                    : "New here? Create a profile"}
                </Text>
              </Pressable>
            )}
          </View>

          <Text className="mt-5 text-center text-xs leading-5 text-slate-500">
            This profile is stored on this device only. It does not sync to a
            server, and the sign-in screen does not encrypt the database file.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
