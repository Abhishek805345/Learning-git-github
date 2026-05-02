import React from "react";
import { Alert, Pressable, RefreshControl, StyleSheet, Text } from "react-native";

import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import ExpenseCard from "../components/ExpenseCard";
import LoadingState from "../components/LoadingState";
import ScreenContainer from "../components/ScreenContainer";
import { useExpenses } from "../context/ExpenseContext";
import { colors } from "../theme";

const ExpensesScreen = ({ navigation }) => {
  const { expenses, isLoading, lastSyncMessage, refreshExpenses, removeExpense, screenError } =
    useExpenses();

  const handleDelete = (expense) => {
    Alert.alert("Delete expense", "This action removes the selected expense record.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await removeExpense(expense);
          } catch (error) {
            Alert.alert("Delete failed", error.message);
          }
        },
      },
    ]);
  };

  return (
    <ScreenContainer
      contentStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={refreshExpenses} tintColor={colors.primary} />
      }
    >
      <Text style={styles.heading}>Expenses</Text>
      <Text style={styles.subheading}>Review recent entries, edit details, or add something new.</Text>

      <Pressable style={styles.addButton} onPress={() => navigation.navigate("ExpenseForm")}>
        <Text style={styles.addButtonLabel}>Add Expense</Text>
      </Pressable>

      {lastSyncMessage ? <Text style={styles.syncBanner}>{lastSyncMessage}</Text> : null}
      {screenError ? <ErrorState message={screenError} onRetry={refreshExpenses} /> : null}
      {isLoading ? <LoadingState label="Loading your expenses..." /> : null}

      {!isLoading && expenses.length === 0 ? (
        <EmptyState
          title="Nothing logged yet"
          description="Create an expense to start building your spending history and dashboard summary."
        />
      ) : null}

      {!isLoading &&
        expenses.map((expense) => (
          <ExpenseCard
            key={expense.id || expense._id}
            expense={expense}
            onDelete={() => handleDelete(expense)}
            onPress={() => navigation.navigate("ExpenseForm", { expense })}
          />
        ))}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingTop: 12,
  },
  heading: {
    fontSize: 30,
    fontWeight: "900",
    color: colors.text,
  },
  subheading: {
    marginTop: 8,
    marginBottom: 16,
    color: colors.mutedText,
    lineHeight: 22,
  },
  addButton: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    alignSelf: "flex-start",
    paddingHorizontal: 18,
    paddingVertical: 12,
    marginBottom: 16,
  },
  addButtonLabel: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  syncBanner: {
    backgroundColor: colors.warningSoft,
    color: colors.warning,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 16,
    fontWeight: "700",
  },
});

export default ExpensesScreen;
