import React from "react";
import { RefreshControl, StyleSheet, Text, View } from "react-native";

import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import LoadingState from "../components/LoadingState";
import ScreenContainer from "../components/ScreenContainer";
import StatCard from "../components/StatCard";
import { useExpenses } from "../context/ExpenseContext";
import { colors, layout } from "../theme";
import { formatCurrency } from "../utils/formatters";

const DashboardScreen = () => {
  const { isLoading, lastSyncMessage, refreshExpenses, screenError, summary } = useExpenses();

  return (
    <ScreenContainer
      contentStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={refreshExpenses} tintColor={colors.primary} />
      }
    >
      <Text style={styles.heading}>Dashboard</Text>
      <Text style={styles.subheading}>See how your spending is distributed by category.</Text>

      {lastSyncMessage ? <Text style={styles.syncBanner}>{lastSyncMessage}</Text> : null}
      {screenError ? <ErrorState message={screenError} onRetry={refreshExpenses} /> : null}

      <View style={styles.statsRow}>
        <StatCard label="Total spent" value={formatCurrency(summary.totalSpent)} />
        <View style={styles.gap} />
        <StatCard label="Entries" value={String(summary.expenseCount)} accent="warning" />
      </View>

      {isLoading ? <LoadingState label="Refreshing your dashboard..." /> : null}

      {!isLoading && summary.summary.length === 0 ? (
        <EmptyState
          title="No expenses yet"
          description="Add your first expense to unlock the category summary and overall totals."
        />
      ) : null}

      {!isLoading &&
        summary.summary.map((item) => (
          <View key={item.category} style={[layout.card, styles.summaryCard]}>
            <View style={styles.summaryHeader}>
              <Text style={styles.category}>{item.category}</Text>
              <Text style={styles.total}>{formatCurrency(item.totalAmount)}</Text>
            </View>
            <Text style={styles.summaryMeta}>
              {item.count} {item.count === 1 ? "expense" : "expenses"}
            </Text>
          </View>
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
    color: colors.mutedText,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 18,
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
  statsRow: {
    flexDirection: "row",
    marginBottom: 18,
  },
  gap: {
    width: 12,
  },
  summaryCard: {
    padding: 18,
    marginBottom: 14,
  },
  summaryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  category: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "800",
  },
  total: {
    color: colors.primary,
    fontWeight: "900",
    fontSize: 18,
  },
  summaryMeta: {
    color: colors.mutedText,
    marginTop: 8,
  },
});

export default DashboardScreen;
