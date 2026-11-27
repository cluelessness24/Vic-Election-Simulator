/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useCallback, useContext, useState } from 'react';
import { exportSectionImage, ExportSectionOptions } from '../utils/exportSectionImage';

const STORAGE_KEY_USER_NAME = 'vic_sim_author_name';

function readStoredUserName(): string {
  try {
    return localStorage.getItem(STORAGE_KEY_USER_NAME) || '';
  } catch {
    return '';
  }
}

interface SnapshotSettingsContextValue {
  userName: string;
  isSettingsOpen: boolean;
  pendingSnapshot: ExportSectionOptions | null;
  openSettings: () => void;
  closeSettings: () => void;
  saveUserName: (name: string) => Promise<void>;
  clearUserName: () => void;
  requestSnapshot: (options: ExportSectionOptions) => Promise<boolean>;
}

const SnapshotSettingsContext = createContext<SnapshotSettingsContextValue | null>(null);

export const SnapshotSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userName, setUserName] = useState<string>(() => readStoredUserName());
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [pendingSnapshot, setPendingSnapshot] = useState<ExportSectionOptions | null>(null);

  const openSettings = useCallback(() => {
    setIsSettingsOpen(true);
  }, []);

  const closeSettings = useCallback(() => {
    setIsSettingsOpen(false);
    setPendingSnapshot(null);
  }, []);

  const clearUserName = useCallback(() => {
    setUserName('');
    try {
      localStorage.removeItem(STORAGE_KEY_USER_NAME);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const saveUserName = useCallback(
    async (rawName: string) => {
      const trimmed = rawName.trim();
      setUserName(trimmed);
      try {
        if (trimmed) {
          localStorage.setItem(STORAGE_KEY_USER_NAME, trimmed);
        } else {
          localStorage.removeItem(STORAGE_KEY_USER_NAME);
        }
      } catch {
        // Ignore storage failures
      }

      const snapshotToRun = pendingSnapshot;
      setIsSettingsOpen(false);
      setPendingSnapshot(null);

      if (snapshotToRun && trimmed) {
        await exportSectionImage({
          ...snapshotToRun,
          authorName: trimmed,
        });
      }
    },
    [pendingSnapshot]
  );

  const requestSnapshot = useCallback(
    async (options: ExportSectionOptions): Promise<boolean> => {
      const trimmed = userName.trim();
      if (!trimmed) {
        setPendingSnapshot(options);
        setIsSettingsOpen(true);
        return false;
      }

      await exportSectionImage({
        ...options,
        authorName: trimmed,
      });
      return true;
    },
    [userName]
  );

  return (
    <SnapshotSettingsContext.Provider
      value={{
        userName,
        isSettingsOpen,
        pendingSnapshot,
        openSettings,
        closeSettings,
        saveUserName,
        clearUserName,
        requestSnapshot,
      }}
    >
      {children}
    </SnapshotSettingsContext.Provider>
  );
};

export function useSnapshotSettings(): SnapshotSettingsContextValue {
  const ctx = useContext(SnapshotSettingsContext);
  if (!ctx) {
    throw new Error('useSnapshotSettings must be used within SnapshotSettingsProvider');
  }
  return ctx;
}
