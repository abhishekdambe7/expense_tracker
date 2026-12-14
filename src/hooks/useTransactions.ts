"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getErrorMessage } from "@/lib/format";
import { supabase } from "@/lib/supabase";
import type { Transaction, TransactionInput } from "@/types/database";

type UseTransactionsOptions = {
  startDate: string;
  endDate: string;
};

export function useTransactions({ startDate, endDate }: UseTransactionsOptions) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const requireClient = useCallback(() => {
    if (!supabase) {
      throw new Error(
        "Supabase is not configured. Add the project URL and anon key to .env.local.",
      );
    }
    return supabase;
  }, []);

  const getUserId = useCallback(async () => {
    const client = requireClient();
    const { data, error: sessionError } = await client.auth.getSession();
    if (sessionError) throw sessionError;
    if (data.session) return data.session.user.id;

    const { data: authData, error: authError } =
      await client.auth.signInAnonymously();
    if (authError) throw authError;
    if (!authData.user) {
      throw new Error("Supabase did not return a user session.");
    }
    return authData.user.id;
  }, [requireClient]);

  const loadTransactions = useCallback(async () => {
    const currentRequestId = ++requestId.current;
    setLoading(true);
    setError(null);

    const isValidDate = (value: string) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
      const parsedDate = new Date(`${value}T00:00:00Z`);
      return (
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === value
      );
    };

    if (!isValidDate(startDate) || !isValidDate(endDate)) {
      if (currentRequestId === requestId.current) {
        setTransactions([]);
        setError("Choose a valid start and end date.");
        setLoading(false);
      }
      return;
    }

    if (startDate > endDate) {
      if (currentRequestId === requestId.current) {
        setTransactions([]);
        setError("The start date must be on or before the end date.");
        setLoading(false);
      }
      return;
    }

    try {
      const client = requireClient();
      await getUserId();
      const { data, error: queryError } = await client
        .from("transactions")
        .select("*")
        .gte("transaction_date", startDate)
        .lte("transaction_date", endDate)
        .order("transaction_date", { ascending: false })
        .order("created_at", { ascending: false });

      if (queryError) throw queryError;
      if (currentRequestId === requestId.current) {
        setTransactions(data ?? []);
      }
    } catch (loadError) {
      if (currentRequestId === requestId.current) {
        setTransactions([]);
        setError(getErrorMessage(loadError));
      }
    } finally {
      if (currentRequestId === requestId.current) {
        setLoading(false);
      }
    }
  }, [endDate, getUserId, requireClient, startDate]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) void loadTransactions();
    });
    return () => {
      active = false;
    };
  }, [loadTransactions]);

  const addTransaction = useCallback(
    async (input: TransactionInput) => {
      try {
        const client = requireClient();
        const userId = await getUserId();
        const { error: insertError } = await client
          .from("transactions")
          .insert({ ...input, user_id: userId });
        if (insertError) throw insertError;
        await loadTransactions();
      } catch (mutationError) {
        const message = getErrorMessage(mutationError);
        setError(message);
        throw new Error(message);
      }
    },
    [getUserId, loadTransactions, requireClient],
  );

  const updateTransaction = useCallback(
    async (id: string, input: TransactionInput) => {
      try {
        const client = requireClient();
        const { error: updateError } = await client
          .from("transactions")
          .update(input)
          .eq("id", id);
        if (updateError) throw updateError;
        await loadTransactions();
      } catch (mutationError) {
        const message = getErrorMessage(mutationError);
        setError(message);
        throw new Error(message);
      }
    },
    [loadTransactions, requireClient],
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      try {
        const client = requireClient();
        const { error: deleteError } = await client
          .from("transactions")
          .delete()
          .eq("id", id);
        if (deleteError) throw deleteError;
        await loadTransactions();
      } catch (mutationError) {
        const message = getErrorMessage(mutationError);
        setError(message);
        throw new Error(message);
      }
    },
    [loadTransactions, requireClient],
  );

  return {
    transactions,
    loading,
    error,
    dismissError: () => setError(null),
    addTransaction,
    updateTransaction,
    deleteTransaction,
    refresh: loadTransactions,
  };
}
