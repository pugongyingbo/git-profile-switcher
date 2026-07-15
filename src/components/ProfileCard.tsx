import { Profile } from "../types";

interface ProfileCardProps {
  profile: Profile;
  isActive: boolean;
  onSwitch: (id: string) => void;
  onEdit: (profile: Profile) => void;
  onDelete: (id: string) => void;
}

export function ProfileCard({
  profile,
  isActive,
  onSwitch,
  onEdit,
  onDelete,
}: ProfileCardProps) {
  const colorMap: Record<string, string> = {
    blue: "bg-blue-500",
    green: "bg-green-500",
    purple: "bg-purple-500",
    orange: "bg-orange-500",
    pink: "bg-pink-500",
    cyan: "bg-cyan-500",
  };

  const bgColor = profile.color ? colorMap[profile.color] || "bg-gray-500" : "bg-gray-500";

  return (
    <div
      className={`bg-white rounded-lg border p-4 transition-all ${
        isActive
          ? "border-primary-500 ring-2 ring-primary-200"
          : "border-gray-200 hover:border-gray-300"
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-full ${bgColor} flex items-center justify-center text-white font-medium`}
          >
            {profile.label.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-medium text-gray-900">{profile.label}</h3>
              {isActive && (
                <span className="px-2 py-0.5 text-xs font-medium bg-primary-100 text-primary-700 rounded-full">
                  当前
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500">
              {profile.name} &lt;{profile.email}&gt;
            </p>
            {profile.ssh_key && (
              <p className="text-xs text-gray-400 mt-1">
                SSH: {profile.ssh_key.split("/").pop()}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isActive && (
            <button
              onClick={() => onSwitch(profile.id)}
              className="px-3 py-1.5 text-sm font-medium text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
            >
              切换
            </button>
          )}
          <button
            onClick={() => onEdit(profile)}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            title="编辑"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => onDelete(profile.id)}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="删除"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
