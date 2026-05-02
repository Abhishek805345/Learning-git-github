import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, layout } from "../theme";
import { formatCurrency, formatDisplayDate } from "../utils/formatters";

const ExpenseCard = ({ expense, onPress, onDelete }) => (
  <Pressable style={[layout.card, styles.card]} onPress={onPress}>
    <View style={styles.row}>
      <View style={styles.left}>
        <Text style={styles.category}>{expense.category}</Text>
        <Text style={styles.date}>{formatDisplayDate(expense.date)}</Text>
      </View>
      <Text style={styles.amount}>{formatCurrency(expense.amount)}</Text>
    </View>

    {expense.note ? <Text style={styles.note}>{expense.note}</Text> : null}

    <View style={styles.footer}>
      <Text style={expense.pendingSync ? styles.pending : styles.synced}>
        {expense.pendingSync ? "Pending sync" : "Synced"}
      </Text>
      <Pressable onPress={onDelete}>
        <Text style={styles.deleteLabel}>Delete</Text>
      </Pressable>
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  card: {
    padding: 18,
    marginBottom: 14,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  left: {
    flex: 1,
    marginRight: 12,
  },
  category: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.text,
  },
  date: {
    marginTop: 4,
    color: colors.mutedText,
  },
  amount: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.primary,
  },
  note: {
    marginTop: 12,
    color: colors.text,
    lineHeight: 21,
  },
  footer: {
    marginTop: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pending: {
    color: colors.warning,
    fontWeight: "700",
  },
  synced: {
    color: colors.success,
    fontWeight: "700",
  },
  deleteLabel: {
    color: colors.danger,
    fontWeight: "800",
  },
});

export default ExpenseCard;
