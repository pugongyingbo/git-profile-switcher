import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { ProjectBinding, Profile } from "../types";

interface ProjectListProps {
  bindings: ProjectBinding[];
  profiles: Profile[];
  onRefresh: () => void;
}

export function ProjectList({ bindings, profiles, onRefresh }: ProjectListProps) {
  const [scanning, setScanning] = useState(false);

  const handleScan = async () => {
    setScanning(true);
    try {
      // Scan common directories
      const home = await invoke<string>("get_home_dir");
      const directories = [`${home}/github`, `${home}/work`, `${home}/projects`];
      await invoke("scan_projects", { directories });
      onRefresh();
    } catch (error) {
      console.error("Failed to scan projects:", error);
    } finally {
      setScanning(false);
    }
  };

  const getProfileForBinding = (profileId: string) => {
    return profiles.find((p) => p.id === profileId);
  };

  if (bindings.length === 0) {
    return (
      <div className="text-center py-12">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
          />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900">暂无项目绑定</h3>
        <p className="mt-1 text-sm text-gray-500">
          在项目目录下使用命令行工具绑定账号。
        </p>
        <div className="mt-4">
          <button
            onClick={handleScan}
            disabled={scanning}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
          >
            {scanning ? "扫描中..." : "扫描项目"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-medium text-gray-900">项目绑定</h2>
        <button
          onClick={handleScan}
          disabled={scanning}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
        >
          {scanning ? "扫描中..." : "扫描项目"}
        </button>
      </div>

      <div className="space-y-3">
        {bindings.map((binding) => {
          const profile = getProfileForBinding(binding.profile_id);
          return (
            <div
              key={binding.project_dir}
              className="bg-white rounded-lg border border-gray-200 p-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-4 h-4 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                      />
                    </svg>
                    <span className="font-medium text-gray-900">
                      {binding.label || binding.project_dir.split("/").pop()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">{binding.project_dir}</p>
                </div>

                {profile && (
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">{profile.label}</p>
                      <p className="text-xs text-gray-500">{profile.email}</p>
                    </div>
                    <div
                      className={`w-3 h-3 rounded-full ${
                        profile.color === "blue"
                          ? "bg-blue-500"
                          : profile.color === "green"
                          ? "bg-green-500"
                          : profile.color === "purple"
                          ? "bg-purple-500"
                          : profile.color === "orange"
                          ? "bg-orange-500"
                          : profile.color === "pink"
                          ? "bg-pink-500"
                          : "bg-cyan-500"
                      }`}
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
