import { Profile } from "../types";
import { ProfileCard } from "./ProfileCard";

interface ProfileListProps {
  profiles: Profile[];
  activeProfile: Profile | null;
  onSwitch: (id: string) => void;
  onEdit: (profile: Profile) => void;
  onDelete: (id: string) => void;
}

export function ProfileList({
  profiles,
  activeProfile,
  onSwitch,
  onEdit,
  onDelete,
}: ProfileListProps) {
  if (profiles.length === 0) {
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
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
          />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900">暂无账号</h3>
        <p className="mt-1 text-sm text-gray-500">
          点击右上角 "添加账号" 开始配置你的 Git 账号。
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-medium text-gray-900">账号列表</h2>
      <div className="grid gap-4">
        {profiles.map((profile) => (
          <ProfileCard
            key={profile.id}
            profile={profile}
            isActive={activeProfile?.id === profile.id}
            onSwitch={onSwitch}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}
