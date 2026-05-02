import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors } from "../theme";

const ErrorState = ({ message, onRetry }) => (
  <View style={styles.container}>
    <Text style={styles.title}>Something needs attention</Text>
    <Text style={styles.message}>{message}</Text>
    {onRetry ? (
      <Pressable style={styles.button} onPress={onRetry}>
        <Text style={styles.buttonLabel}>Try Again</Text>
      </Pressable>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.dangerSoft,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "#F7C7C2",
  },
  title: {
    color: colors.danger,
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 6,
  },
  message: {
    color: colors.text,
    lineHeight: 21,
  },
  button: {
    marginTop: 14,
    alignSelf: "flex-start",
    backgroundColor: colors.danger,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
  },
  buttonLabel: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});

export default ErrorState;
