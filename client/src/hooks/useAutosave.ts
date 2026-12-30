import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import { updatePageApi, type UpdatePagePayload } from "@/api/pages.api";
import type { Page } from "@/types";

export type SaveStatus = "idle" | "saving" | "saved" | "error" | "conflict";

interface UseAutosaveOptions {
  pageId: string;
  initialVersion: number;
  debounceMs?: number;
  onSaved?: (updated: Page) => void;
}

export function useAutosave({
  pageId,
  initialVersion,
  debounceMs = 800,
  onSaved,
}: UseAutosaveOptions) {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const versionRef = useRef<number>(initialVersion);
  const seqRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);
  const pendingPayloadRef = useRef<UpdatePagePayload | null>(null);
  const mountedRef = useRef<boolean>(true);

  useEffect(() => {
    versionRef.current = initialVersion;
    setStatus("idle");
    setErrorMessage(null);
    pendingPayloadRef.current = null;
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, [pageId, initialVersion]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  // Warn user if leaving with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (pendingPayloadRef.current !== null || status === "saving" || status === "error") {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [status]);

  const flushSave = useCallback(async () => {
    const payload = pendingPayloadRef.current;
    if (!payload) return;

    const mySeq = ++seqRef.current;
    setStatus("saving");
    setErrorMessage(null);

    try {
      const updated = await updatePageApi(pageId, {
        ...payload,
        expectedVersion: versionRef.current,
      });

      // Ignore stale responses if a newer save has started
      if (!mountedRef.current || mySeq !== seqRef.current) return;

      versionRef.current = updated.version;
      // Clear pending only if nothing newer was queued while saving
      if (pendingPayloadRef.current === payload) {
        pendingPayloadRef.current = null;
      }
      setStatus("saved");
      onSaved?.(updated);
    } catch (err) {
      if (!mountedRef.current || mySeq !== seqRef.current) return;

      if (axios.isAxiosError(err) && err.response?.status === 409) {
        setStatus("conflict");
        setErrorMessage(
          "Updated in another tab or session. Reload to sync the latest version."
        );
        return;
      }

      setStatus("error");
      setErrorMessage("Could not save changes. Check your connection and retry.");
    }
  }, [pageId, onSaved]);

  const queueSave = useCallback(
    (patch: Omit<UpdatePagePayload, "expectedVersion">) => {
      pendingPayloadRef.current = {
        ...(pendingPayloadRef.current ?? {}),
        ...patch,
      };
      setStatus("saving");

      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        void flushSave();
      }, debounceMs);
    },
    [debounceMs, flushSave]
  );

  const retry = useCallback(() => {
    if (pendingPayloadRef.current) {
      void flushSave();
    }
  }, [flushSave]);

  return {
    status,
    errorMessage,
    queueSave,
    retry,
    flushSave,
  };
}
