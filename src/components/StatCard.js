import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors, layout } from "../theme";

const StatCard = ({ label, value, accent = "primary" }) => (
  <View style={[layout.card, styles.card]}>
    <Text style={styles.label}>{label}</Text>
    <Text style={[styles.value, accent === "warning" && styles.warningValue]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    padding: 18,
    flex: 1,
  },
  label: {
    color: colors.mutedText,
    fontSize: 13,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  value: {
    marginTop: 10,
    color: colors.primary,
    fontSize: 24,
    fontWeight: "900",
  },
  warningValue: {
    color: colors.warning,
  },
});

export default StatCard;
