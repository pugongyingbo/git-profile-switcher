import { Profile } from "../types";

interface StatusBarProps {
  activeProfile: Profile | null;
}

export function StatusBar({ activeProfile }: StatusBarProps) {
  return (
    <div className="bg-white border-t border-gray-200 px-6 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-gray-600">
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

        <div className="text-xs text-gray-400">Git Profile Switcher v1.0.0</div>
      </div>
    </div>
  );
}
