import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Profile } from "../types";

interface SshKey {
  name: string;
  path: string;
  pubPath: string;
  isGithub: boolean;
}

interface StatusBarProps {
  activeProfile: Profile | null;
}

export function StatusBar({ activeProfile }: StatusBarProps) {
  const [sshKeys, setSshKeys] = useState<SshKey[]>([]);

  useEffect(() => {
    loadSshKeys();
  }, []);

  const loadSshKeys = async () => {
    try {
      const keys = await invoke<SshKey[]>("scan_ssh_keys");
      setSshKeys(keys);
    } catch (error) {
      console.error("Failed to load SSH keys:", error);
    }
  };

  return (
    <div className="bg-white border-t border-gray-200 px-6 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>
              当前全局:{" "}
              {activeProfile ? (
                <>
                  <span className="font-medium">{activeProfile.label}</span>
                  <span className="text-gray-400 mx-1">-</span>
                  <span>{activeProfile.email}</span>
                </>
              ) : (
                <span className="text-gray-400">未设置</span>
              )}
            </span>
          </div>

          {sshKeys.length > 0 && (
            <div className="flex items-center gap-2 border-l border-gray-200 pl-4">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                />
              </svg>
              <span>
                SSH Keys: <span className="font-medium">{sshKeys.length}</span>
                {sshKeys.some((k) => k.isGithub) && (
                  <span className="text-green-600 ml-1">(GitHub)</span>
                )}
              </span>
            </div>
          )}
        </div>

        <div className="text-xs text-gray-400">Git Profile Switcher v1.0.0</div>
      </div>
    </div>
  );
}
