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
  const timerRef = useRef<number | null>(null);
  const pendingPayloadRef = useRef<UpdatePagePayload | null>(null);
  const inFlightRef = useRef<boolean>(false);
  const mountedRef = useRef<boolean>(true);
  const activePageIdRef = useRef<string>(pageId);

  // Reset only when switching to a different page (never on our own version bump!)
  useEffect(() => {
    if (activePageIdRef.current === pageId) {
      if (initialVersion > versionRef.current) {
        versionRef.current = initialVersion;
      }
      return;
    }

    activePageIdRef.current = pageId;
    versionRef.current = initialVersion;
    setStatus("idle");
    setErrorMessage(null);
    pendingPayloadRef.current = null;
    inFlightRef.current = false;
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
      if (
        pendingPayloadRef.current !== null ||
        inFlightRef.current ||
        status === "saving" ||
        status === "error"
      ) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [status]);

  const flushSave = useCallback(async () => {
    // Serialize in-flight requests so concurrent edits never collide with 409
    if (inFlightRef.current) return;

    const payload = pendingPayloadRef.current;
    if (!payload) return;

    const requestPageId = pageId;
    pendingPayloadRef.current = null;
    inFlightRef.current = true;
    setStatus("saving");
    setErrorMessage(null);

    try {
      const updated = await updatePageApi(requestPageId, {
        ...payload,
        expectedVersion: versionRef.current,
      });

      inFlightRef.current = false;
      if (!mountedRef.current || activePageIdRef.current !== requestPageId) return;

      versionRef.current = updated.version;
      onSaved?.(updated);

      // If newer edits arrived while saving, flush them right away with the new version
      if (pendingPayloadRef.current !== null) {
        setStatus("saving");
        void flushSave();
      } else {
        setStatus("saved");
      }
    } catch (err) {
      inFlightRef.current = false;
      if (!mountedRef.current || activePageIdRef.current !== requestPageId) return;

      // Preserve failed payload merged under any newer edits so retry never loses data
      pendingPayloadRef.current = {
        ...payload,
        ...(pendingPayloadRef.current ?? {}),
      };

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
    if (pendingPayloadRef.current && !inFlightRef.current) {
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
