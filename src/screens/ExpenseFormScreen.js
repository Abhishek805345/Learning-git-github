import React, { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import FormInput from "../components/FormInput";
import ScreenContainer from "../components/ScreenContainer";
import { useExpenses } from "../context/ExpenseContext";
import { colors, layout } from "../theme";
import { expenseCategories } from "../utils/constants";
import { toInputDate } from "../utils/formatters";
import { validateExpenseForm } from "../utils/validation";

const ExpenseFormScreen = ({ navigation, route }) => {
  const editingExpense = route.params?.expense || null;
  const { saveExpense } = useExpenses();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [errors, setErrors] = useState({});
  const [formValues, setFormValues] = useState(() => ({
    amount: editingExpense ? String(editingExpense.amount) : "",
    category: editingExpense?.category || expenseCategories[0],
    date: editingExpense ? toInputDate(editingExpense.date) : toInputDate(),
    note: editingExpense?.note || "",
  }));

  const title = useMemo(() => (editingExpense ? "Edit expense" : "Add expense"), [editingExpense]);

  const updateField = (key, value) => {
    setFormValues((currentValues) => ({ ...currentValues, [key]: value }));
  };

  const handleSave = async () => {
    const nextErrors = validateExpenseForm(formValues);
    setErrors(nextErrors);
    setServerError("");

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      await saveExpense(formValues, editingExpense);
      navigation.goBack();
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer scroll={false} contentStyle={styles.content}>
      <ScrollView>
        <Text style={styles.heading}>{title}</Text>
        <Text style={styles.subheading}>
          Keep the form lightweight but precise so each entry is easy to review later.
        </Text>

        <View style={[layout.card, styles.card]}>
          <FormInput
            label="Amount"
            value={formValues.amount}
            onChangeText={(value) => updateField("amount", value)}
            error={errors.amount}
            placeholder="45.90"
            keyboardType="decimal-pad"
          />

          <Text style={styles.label}>Category</Text>
          <View style={styles.categoryWrap}>
            {expenseCategories.map((category) => (
              <Pressable
                key={category}
                onPress={() => updateField("category", category)}
                style={[
                  styles.categoryChip,
                  formValues.category === category && styles.categoryChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.categoryLabel,
                    formValues.category === category && styles.categoryLabelActive,
                  ]}
                >
                  {category}
                </Text>
              </Pressable>
            ))}
          </View>
          {errors.category ? <Text style={styles.error}>{errors.category}</Text> : null}

          <FormInput
            label="Date"
            value={formValues.date}
            onChangeText={(value) => updateField("date", value)}
            error={errors.date}
            placeholder="YYYY-MM-DD"
            autoCapitalize="none"
          />

          <FormInput
            label="Note"
            value={formValues.note}
            onChangeText={(value) => updateField("note", value)}
            placeholder="Optional context for this expense"
            multiline
          />

          {serverError ? <Text style={styles.error}>{serverError}</Text> : null}

          <Pressable style={styles.saveButton} onPress={handleSave} disabled={submitting}>
            <Text style={styles.saveLabel}>{submitting ? "Saving..." : "Save Expense"}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingTop: 12,
  },
  heading: {
    color: colors.text,
    fontSize: 30,
    fontWeight: "900",
  },
  subheading: {
    color: colors.mutedText,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 18,
  },
  card: {
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 10,
  },
  categoryWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 8,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryLabel: {
    color: colors.text,
    fontWeight: "700",
  },
  categoryLabelActive: {
    color: "#FFFFFF",
  },
  error: {
    color: colors.danger,
    fontWeight: "700",
    marginBottom: 12,
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
  },
  saveLabel: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 16,
  },
});

export default ExpenseFormScreen;
