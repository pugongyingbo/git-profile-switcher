import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Profile } from "../types";

interface SshKey {
  name: string;
  path: string;
  pubPath: string;
  isGithub: boolean;
}

interface ProfileFormProps {
  profile: Profile | null;
  onClose: () => void;
}

export function ProfileForm({ profile, onClose }: ProfileFormProps) {
  const [label, setLabel] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [sshKey, setSshKey] = useState("");
  const [color, setColor] = useState("blue");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sshKeys, setSshKeys] = useState<SshKey[]>([]);

  useEffect(() => {
    loadSshKeys();
    if (profile) {
      setLabel(profile.label);
      setName(profile.name);
      setEmail(profile.email);
      setSshKey(profile.sshKey || "");
      setColor(profile.color || "blue");
    }
  }, [profile]);

  const loadSshKeys = async () => {
    try {
      const keys = await invoke<SshKey[]>("scan_ssh_keys");
      setSshKeys(keys);
    } catch (error) {
      console.error("Failed to load SSH keys:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (profile) {
        await invoke("update_profile", {
          id: profile.id,
          label,
          name,
          email,
          sshKey: sshKey || undefined,
          gpgKey: undefined,
          color,
        });
      } else {
        await invoke("add_profile", {
          label,
          name,
          email,
          sshKey: sshKey || undefined,
          gpgKey: undefined,
          color,
        });
      }
      onClose();
    } catch (err) {
      setError(err as string);
    } finally {
      setLoading(false);
    }
  };

  const colors = [
    { value: "blue", label: "蓝色" },
    { value: "green", label: "绿色" },
    { value: "purple", label: "紫色" },
    { value: "orange", label: "橙色" },
    { value: "pink", label: "粉色" },
    { value: "cyan", label: "青色" },
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            {profile ? "编辑账号" : "添加账号"}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              显示名称 *
            </label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="如: Personal GitHub"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Git 用户名 *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="如: zhangsan"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Git 邮箱 *
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="如: zhangsan@gmail.com"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              SSH Key (可选)
            </label>
            <select
              value={sshKey}
              onChange={(e) => setSshKey(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">无 SSH Key</option>
              {sshKeys.map((key) => (
                <option key={key.path} value={key.path}>
                  {key.name} {key.isGithub ? "(GitHub)" : ""}
                </option>
              ))}
            </select>
            {sshKeys.length === 0 && (
              <p className="text-xs text-gray-500 mt-1">
                未检测到 SSH Key，请先生成或添加
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              标签颜色
            </label>
            <div className="flex gap-2">
              {colors.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setColor(c.value)}
                  className={`w-8 h-8 rounded-full transition-transform ${
                    color === c.value ? "ring-2 ring-offset-2 ring-primary-500 scale-110" : ""
                  } ${
                    c.value === "blue"
                      ? "bg-blue-500"
                      : c.value === "green"
                      ? "bg-green-500"
                      : c.value === "purple"
                      ? "bg-purple-500"
                      : c.value === "orange"
                      ? "bg-orange-500"
                      : c.value === "pink"
                      ? "bg-pink-500"
                      : "bg-cyan-500"
                  }`}
                  title={c.label}
                />
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
            >
              {loading ? "保存中..." : "保存"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
