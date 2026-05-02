import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import FormInput from "../components/FormInput";
import ScreenContainer from "../components/ScreenContainer";
import { useAuth } from "../context/AuthContext";
import { colors, layout } from "../theme";
import { validateAuthForm } from "../utils/validation";

const AuthScreen = ({ route, navigation }) => {
  const isRegister = route.name === "Register";
  const { login, register } = useAuth();
  const [formValues, setFormValues] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");

  const updateField = (key, value) => {
    setFormValues((currentValues) => ({ ...currentValues, [key]: value }));
  };

  const handleSubmit = async () => {
    const nextErrors = validateAuthForm(formValues, isRegister);
    setErrors(nextErrors);
    setServerError("");

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      if (isRegister) {
        await register(formValues);
      } else {
        await login({ email: formValues.email, password: formValues.password });
      }
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer scroll={false} contentStyle={styles.content}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>Expense Tracker</Text>
        <Text style={styles.title}>
          {isRegister ? "Create your account" : "Welcome back"}
        </Text>
        <Text style={styles.description}>
          Track every expense, stay resilient offline, and keep your budget visible at a glance.
        </Text>
      </View>

      <View style={[layout.card, styles.card]}>
        {isRegister ? (
          <FormInput
            label="Name"
            value={formValues.name}
            onChangeText={(value) => updateField("name", value)}
            error={errors.name}
            placeholder="Jane Doe"
          />
        ) : null}

        <FormInput
          label="Email"
          value={formValues.email}
          onChangeText={(value) => updateField("email", value)}
          error={errors.email}
          placeholder="jane@example.com"
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <FormInput
          label="Password"
          value={formValues.password}
          onChangeText={(value) => updateField("password", value)}
          error={errors.password}
          placeholder="Minimum 6 characters"
          secureTextEntry
        />

        {serverError ? <Text style={styles.serverError}>{serverError}</Text> : null}

        <Pressable style={styles.submitButton} onPress={handleSubmit} disabled={submitting}>
          <Text style={styles.submitLabel}>
            {submitting ? "Please wait..." : isRegister ? "Register" : "Login"}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => navigation.replace(isRegister ? "Login" : "Register")}
          style={styles.switchRow}
        >
          <Text style={styles.switchText}>
            {isRegister ? "Already have an account? Login" : "New here? Create an account"}
          </Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    justifyContent: "center",
    paddingTop: 24,
  },
  hero: {
    marginBottom: 22,
  },
  eyebrow: {
    color: colors.primary,
    fontWeight: "800",
    marginBottom: 10,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 34,
    fontWeight: "900",
    color: colors.text,
    lineHeight: 40,
  },
  description: {
    marginTop: 12,
    color: colors.mutedText,
    lineHeight: 22,
    fontSize: 15,
  },
  card: {
    padding: 20,
  },
  serverError: {
    marginTop: -4,
    marginBottom: 12,
    color: colors.danger,
    fontWeight: "700",
  },
  submitButton: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 6,
  },
  submitLabel: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  switchRow: {
    marginTop: 18,
    alignItems: "center",
  },
  switchText: {
    color: colors.text,
    fontWeight: "700",
  },
});

export default AuthScreen;
