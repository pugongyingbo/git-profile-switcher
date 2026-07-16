import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import { ProjectBinding, Profile } from "../types";

interface ScannedProject {
  path: string;
  name: string;
  has_git: boolean;
  current_user: string | null;
  current_email: string | null;
}

interface ProjectListProps {
  bindings: ProjectBinding[];
  profiles: Profile[];
  onRefresh: () => void;
}

export function ProjectList({ bindings, profiles, onRefresh }: ProjectListProps) {
  const [scanning, setScanning] = useState(false);
  const [scannedProjects, setScannedProjects] = useState<ScannedProject[]>([]);
  const [selectedDir, setSelectedDir] = useState<string | null>(null);

  const handleSelectFolder = async () => {
    try {
      const folder = await open({
        directory: true,
        multiple: false,
        title: "选择要扫描的文件夹",
      });
      if (folder) {
        setSelectedDir(folder);
        await handleScan(folder);
      }
    } catch (error) {
      console.error("Failed to select folder:", error);
    }
  };

  const handleScan = async (dir: string) => {
    setScanning(true);
    try {
      const projects = await invoke<ScannedProject[]>("scan_projects", {
        directories: [dir],
      });
      setScannedProjects(projects);
    } catch (error) {
      console.error("Failed to scan projects:", error);
    } finally {
      setScanning(false);
    }
  };

  const handleBindProject = async (projectPath: string, profileId: string) => {
    try {
      await invoke("set_binding", {
        projectDir: projectPath,
        profileId,
        label: null,
      });
      onRefresh();
    } catch (error) {
      console.error("Failed to bind project:", error);
    }
  };

  const handleRemoveBinding = async (projectPath: string) => {
    try {
      await invoke("remove_binding", { projectDir: projectPath });
      onRefresh();
    } catch (error) {
      console.error("Failed to remove binding:", error);
    }
  };

  const getBindingForProject = (projectPath: string) => {
    return bindings.find((b) => b.projectDir === projectPath);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-medium text-gray-900">项目扫描</h2>
          <p className="text-sm text-gray-500">
            选择文件夹扫描项目，查看每个项目使用的 Git 账号
          </p>
        </div>
        <button
          onClick={handleSelectFolder}
          disabled={scanning}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
        >
          {scanning ? "扫描中..." : "选择文件夹扫描"}
        </button>
      </div>

      {/* Selected Directory */}
      {selectedDir && (
        <div className="bg-gray-100 rounded-lg p-3">
          <p className="text-sm text-gray-600">
            <span className="font-medium">扫描目录：</span>
            <span className="ml-2 font-mono text-gray-800">{selectedDir}</span>
          </p>
        </div>
      )}

      {/* Scan Results */}
      {scannedProjects.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-md font-medium text-gray-900">
            发现 {scannedProjects.length} 个 Git 项目
          </h3>

          {scannedProjects.map((project) => {
            const binding = getBindingForProject(project.path);
            const boundProfile = binding
              ? profiles.find((p) => p.id === binding.profileId)
              : null;

            return (
              <div
                key={project.path}
                className="bg-white rounded-lg border border-gray-200 p-4"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <svg
                        className="w-4 h-4 text-gray-400 flex-shrink-0"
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
                        {project.name}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1 ml-6 truncate">
                      {project.path}
                    </p>

                    {/* Current Git User */}
                    {project.current_user && (
                      <div className="mt-2 ml-6 flex items-center gap-2">
                        <span className="text-xs text-gray-400">当前使用：</span>
                        <span className="text-sm font-medium text-gray-700">
                          {project.current_user}
                        </span>
                        {project.current_email && (
                          <span className="text-xs text-gray-400">
                            &lt;{project.current_email}&gt;
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Binding Actions */}
                  <div className="flex-shrink-0 ml-4">
                    {boundProfile ? (
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-2 px-3 py-1 bg-green-50 rounded-full">
                          <div
                            className={`w-2 h-2 rounded-full ${
                              boundProfile.color === "blue"
                                ? "bg-blue-500"
                                : boundProfile.color === "green"
                                ? "bg-green-500"
                                : boundProfile.color === "purple"
                                ? "bg-purple-500"
                                : boundProfile.color === "orange"
                                ? "bg-orange-500"
                                : boundProfile.color === "pink"
                                ? "bg-pink-500"
                                : "bg-cyan-500"
                            }`}
                          />
                          <span className="text-sm font-medium text-green-700">
                            {boundProfile.label}
                          </span>
                        </div>
                        <button
                          onClick={() => handleRemoveBinding(project.path)}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                          title="解除绑定"
                        >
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
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        </button>
                      </div>
                    ) : (
                      <select
                        className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        value=""
                        onChange={(e) => {
                          if (e.target.value) {
                            handleBindProject(project.path, e.target.value);
                          }
                        }}
                      >
                        <option value="">绑定账号...</option>
                        {profiles.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {scannedProjects.length === 0 && !scanning && (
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
          <h3 className="mt-2 text-sm font-medium text-gray-900">暂无扫描结果</h3>
          <p className="mt-1 text-sm text-gray-500">
            点击"选择文件夹扫描"开始查找 Git 项目
          </p>
        </div>
      )}
    </div>
  );
}
