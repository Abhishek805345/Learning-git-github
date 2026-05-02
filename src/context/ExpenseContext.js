import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

import {
  createExpenseRequest,
  deleteExpenseRequest,
  getExpensesRequest,
  getSummaryRequest,
  updateExpenseRequest,
} from "../api/expenseApi";
import { useAuth } from "./AuthContext";
import { readJson, saveJson } from "../storage/localStorage";
import { storageKeys } from "../storage/storageKeys";

const ExpenseContext = createContext(null);

const sanitizeExpense = (expense) => ({
  ...expense,
  amount: Number(expense.amount),
});

const buildLocalSummary = (expenses) => {
  const totals = expenses.reduce(
    (accumulator, expense) => {
      const amount = Number(expense.amount) || 0;
      accumulator.totalSpent += amount;
      accumulator.expenseCount += 1;
      accumulator.map[expense.category] = (accumulator.map[expense.category] || 0) + amount;
      return accumulator;
    },
    { totalSpent: 0, expenseCount: 0, map: {} }
  );

  return {
    totalSpent: Number(totals.totalSpent.toFixed(2)),
    expenseCount: totals.expenseCount,
    summary: Object.entries(totals.map)
      .map(([category, totalAmount]) => ({
        category,
        totalAmount: Number(totalAmount.toFixed(2)),
        count: expenses.filter((item) => item.category === category).length,
      }))
      .sort((left, right) => right.totalAmount - left.totalAmount),
  };
};

export const ExpenseProvider = ({ children }) => {
  const { token, isAuthenticated } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({ totalSpent: 0, expenseCount: 0, summary: [] });
  const [queue, setQueue] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [screenError, setScreenError] = useState("");
  const [lastSyncMessage, setLastSyncMessage] = useState("");

  useEffect(() => {
    const restoreLocalData = async () => {
      const [storedExpenses, storedQueue] = await Promise.all([
        readJson(storageKeys.expensesCache, []),
        readJson(storageKeys.expenseQueue, []),
      ]);

      setExpenses(storedExpenses || []);
      setSummary(buildLocalSummary(storedExpenses || []));
      setQueue(storedQueue || []);
    };

    restoreLocalData();
  }, []);

  useEffect(() => {
    saveJson(storageKeys.expensesCache, expenses);
    setSummary(buildLocalSummary(expenses));
  }, [expenses]);

  useEffect(() => {
    saveJson(storageKeys.expenseQueue, queue);
  }, [queue]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshExpenses();
    } else {
      setExpenses([]);
      setSummary({ totalSpent: 0, expenseCount: 0, summary: [] });
      setQueue([]);
    }
  }, [isAuthenticated]);

  const replaceExpense = (predicate, updater) => {
    setExpenses((currentExpenses) =>
      currentExpenses.map((expense) => (predicate(expense) ? updater(expense) : expense))
    );
  };

  const enqueueAction = async (entry) => {
    setQueue((currentQueue) => [...currentQueue, entry]);
  };

  const syncPendingActions = async () => {
    if (!token || queue.length === 0) {
      return;
    }

    let workingQueue = [...queue];

    for (const item of queue) {
      try {
        if (item.type === "create") {
          const response = await createExpenseRequest(token, item.payload);
          setExpenses((currentExpenses) =>
            currentExpenses.map((expense) =>
              expense.id === item.localId
                ? { ...response.expense, pendingSync: false, id: response.expense._id }
                : expense
            )
          );
        }

        if (item.type === "update") {
          const response = await updateExpenseRequest(token, item.serverId, item.payload);
          replaceExpense(
            (expense) => expense.id === item.serverId || expense._id === item.serverId,
            () => ({ ...response.expense, pendingSync: false, id: response.expense._id })
          );
        }

        if (item.type === "delete") {
          await deleteExpenseRequest(token, item.serverId);
        }

        workingQueue = workingQueue.filter((queuedItem) => queuedItem.localQueueId !== item.localQueueId);
        setQueue(workingQueue);
      } catch (error) {
        if (error.isNetworkError) {
          setLastSyncMessage("Offline changes are still queued and will retry later.");
          return;
        }
      }
    }

    setLastSyncMessage(workingQueue.length === 0 ? "All offline changes are synced." : "");
  };

  const refreshExpenses = async ({ silent = false, skipSync = false } = {}) => {
    if (!token) {
      return;
    }

    if (!silent) {
      setIsLoading(true);
    }
    setScreenError("");

    try {
      if (!skipSync) {
        await syncPendingActions();
      }
      const [expenseResponse, summaryResponse] = await Promise.all([
        getExpensesRequest(token),
        getSummaryRequest(token),
      ]);

      const normalizedExpenses = expenseResponse.expenses.map((expense) => ({
        ...sanitizeExpense(expense),
        id: expense._id,
        pendingSync: false,
      }));

      setExpenses(normalizedExpenses);
      setSummary(summaryResponse);
      setLastSyncMessage(queue.length ? "Some changes are still pending sync." : "");
    } catch (error) {
      if (error.isNetworkError) {
        setLastSyncMessage("Showing cached expenses while you are offline.");
      } else {
        setScreenError(error.message);
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  };

  const saveExpense = async (payload, editingExpense) => {
    const normalizedPayload = {
      ...payload,
      amount: Number(payload.amount),
      date: new Date(payload.date).toISOString(),
    };

    if (!editingExpense) {
      const tempId = `local-${Date.now()}`;
      const optimisticExpense = {
        ...normalizedPayload,
        id: tempId,
        _id: tempId,
        pendingSync: true,
      };

      setExpenses((currentExpenses) => [optimisticExpense, ...currentExpenses]);

      try {
        const response = await createExpenseRequest(token, normalizedPayload);
        setExpenses((currentExpenses) =>
          currentExpenses.map((expense) =>
            expense.id === tempId
              ? { ...sanitizeExpense(response.expense), id: response.expense._id, pendingSync: false }
              : expense
          )
        );
        setLastSyncMessage("");
      } catch (error) {
        if (!error.isNetworkError) {
          setExpenses((currentExpenses) => currentExpenses.filter((expense) => expense.id !== tempId));
          throw error;
        }

        await enqueueAction({
          type: "create",
          payload: normalizedPayload,
          localId: tempId,
          localQueueId: `${tempId}-create`,
        });
        setLastSyncMessage("Expense saved offline and queued for sync.");
      }

      return;
    }

    const expenseId = editingExpense.id || editingExpense._id;

    if (String(expenseId).startsWith("local-")) {
      replaceExpense(
        (expense) => expense.id === expenseId || expense._id === expenseId,
        (expense) => ({
          ...expense,
          ...normalizedPayload,
          pendingSync: true,
        })
      );
      setQueue((currentQueue) =>
        currentQueue.map((item) =>
          item.type === "create" && item.localId === expenseId
            ? { ...item, payload: normalizedPayload }
            : item
        )
      );
      setLastSyncMessage("Updated a locally saved expense. It will sync when you are back online.");
      return;
    }

    replaceExpense(
      (expense) => expense.id === expenseId || expense._id === expenseId,
      (expense) => ({
        ...expense,
        ...normalizedPayload,
        pendingSync: true,
      })
    );

    try {
      const response = await updateExpenseRequest(token, expenseId, normalizedPayload);
      replaceExpense(
        (expense) => expense.id === expenseId || expense._id === expenseId,
        () => ({ ...sanitizeExpense(response.expense), id: response.expense._id, pendingSync: false })
      );
      setLastSyncMessage("");
    } catch (error) {
      if (!error.isNetworkError) {
        throw error;
      }

      await enqueueAction({
        type: "update",
        payload: normalizedPayload,
        serverId: expenseId,
        localQueueId: `${expenseId}-update-${Date.now()}`,
      });
      setLastSyncMessage("Expense update saved offline and queued for sync.");
    }
  };

  const removeExpense = async (expense) => {
    const expenseId = expense.id || expense._id;
    const previousExpenses = [...expenses];
    setExpenses((currentExpenses) =>
      currentExpenses.filter((item) => (item.id || item._id) !== expenseId)
    );

    if (String(expenseId).startsWith("local-")) {
      setQueue((currentQueue) => currentQueue.filter((item) => item.localId !== expenseId));
      return;
    }

    try {
      await deleteExpenseRequest(token, expenseId);
      setLastSyncMessage("");
    } catch (error) {
      if (!error.isNetworkError) {
        setExpenses(previousExpenses);
        throw error;
      }

      await enqueueAction({
        type: "delete",
        serverId: expenseId,
        localQueueId: `${expenseId}-delete-${Date.now()}`,
      });
      setLastSyncMessage("Expense removal queued until you are back online.");
    }
  };

  const value = useMemo(
    () => ({
      expenses,
      summary,
      queue,
      isLoading,
      screenError,
      lastSyncMessage,
      refreshExpenses,
      removeExpense,
      saveExpense,
      syncPendingActions,
    }),
    [expenses, isLoading, lastSyncMessage, queue, screenError, summary]
  );

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
};

export const useExpenses = () => {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error("useExpenses must be used within ExpenseProvider");
  }
  return context;
};
