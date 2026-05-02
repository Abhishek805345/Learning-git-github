import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import ScreenContainer from "../components/ScreenContainer";
import { useAuth } from "../context/AuthContext";
import { useExpenses } from "../context/ExpenseContext";
import { colors, layout } from "../theme";

const ProfileScreen = () => {
  const { logout, user } = useAuth();
  const { queue } = useExpenses();

  return (
    <ScreenContainer scroll={false} contentStyle={styles.content}>
      <Text style={styles.heading}>Profile</Text>
      <Text style={styles.subheading}>Account and sync details for the current session.</Text>

      <View style={[layout.card, styles.card]}>
        <Text style={styles.label}>Name</Text>
        <Text style={styles.value}>{user?.name || "-"}</Text>

        <Text style={styles.label}>Email</Text>
        <Text style={styles.value}>{user?.email || "-"}</Text>

        <Text style={styles.label}>Pending offline actions</Text>
        <Text style={styles.value}>{queue.length}</Text>
      </View>

      <Pressable style={styles.logoutButton} onPress={logout}>
        <Text style={styles.logoutLabel}>Logout</Text>
      </Pressable>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    justifyContent: "center",
  },
  heading: {
    fontSize: 30,
    fontWeight: "900",
    color: colors.text,
  },
  subheading: {
    marginTop: 8,
    marginBottom: 18,
    color: colors.mutedText,
    lineHeight: 22,
  },
  card: {
    padding: 20,
  },
  label: {
    color: colors.mutedText,
    fontSize: 13,
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginTop: 12,
  },
  value: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
    marginTop: 4,
  },
  logoutButton: {
    marginTop: 20,
    backgroundColor: colors.danger,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
  },
  logoutLabel: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
});

export default ProfileScreen;
