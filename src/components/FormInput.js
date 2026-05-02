import React from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

import { colors } from "../theme";

const FormInput = ({ label, error, multiline = false, style, ...props }) => (
  <View style={styles.wrapper}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      placeholderTextColor={colors.mutedText}
      multiline={multiline}
      style={[styles.input, multiline && styles.multilineInput, style]}
      {...props}
    />
    {error ? <Text style={styles.error}>{error}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: colors.text,
    fontSize: 16,
  },
  multilineInput: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  error: {
    marginTop: 6,
    color: colors.danger,
    fontSize: 13,
  },
});

export default FormInput;
