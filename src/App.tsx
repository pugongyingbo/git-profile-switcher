import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { ProfileList } from "./components/ProfileList";
import { ProfileForm } from "./components/ProfileForm";
import { ProjectList } from "./components/ProjectList";
import { StatusBar } from "./components/StatusBar";
import { Profile, ProjectBinding } from "./types";

function App() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [bindings, setBindings] = useState<ProjectBinding[]>([]);
  const [activeProfile, setActiveProfile] = useState<Profile | null>(null);
  const [activeTab, setActiveTab] = useState<"profiles" | "projects">("profiles");
  const [showForm, setShowForm] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [profilesData, bindingsData, activeData] = await Promise.all([
        invoke<Profile[]>("get_profiles"),
        invoke<ProjectBinding[]>("get_bindings"),
        invoke<Profile | null>("get_active_profile"),
      ]);
      setProfiles(profilesData);
      setBindings(bindingsData);
      setActiveProfile(activeData);
    } catch (error) {
      console.error("Failed to load data:", error);
    }
  };

  const handleAddProfile = () => {
    setEditingProfile(null);
    setShowForm(true);
  };

  const handleEditProfile = (profile: Profile) => {
    setEditingProfile(profile);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingProfile(null);
    loadData();
  };

  const handleSwitchProfile = async (id: string) => {
    try {
      await invoke("switch_profile", { id });
      loadData();
    } catch (error) {
      console.error("Failed to switch profile:", error);
    }
  };

  const handleDeleteProfile = async (id: string) => {
    try {
      await invoke("delete_profile", { id });
      loadData();
    } catch (error) {
      console.error("Failed to delete profile:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex h-screen">
        {/* Sidebar */}
        <div className="w-16 bg-gray-900 flex flex-col items-center py-4 gap-4">
          <div className="mb-2">
            <img src="/logo.svg" alt="Logo" className="w-10 h-10" />
          </div>
          <button
            onClick={() => setActiveTab("profiles")}
            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
              activeTab === "profiles"
                ? "bg-primary-600 text-white"
                : "text-gray-400 hover:bg-gray-800"
            }`}
            title="账号管理"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </button>
          <button
            onClick={() => setActiveTab("projects")}
            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
              activeTab === "projects"
                ? "bg-primary-600 text-white"
                : "text-gray-400 hover:bg-gray-800"
            }`}
            title="项目绑定"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
          </button>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          <header className="bg-white border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src="/logo.svg" alt="Logo" className="w-8 h-8" />
                <h1 className="text-xl font-semibold text-gray-900">
                  Git Profile Switcher
                </h1>
              </div>
              {activeTab === "profiles" && (
                <button
                  onClick={handleAddProfile}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  + 添加账号
                </button>
              )}
            </div>
          </header>

          <main className="flex-1 overflow-auto p-6">
            {activeTab === "profiles" ? (
              <ProfileList
                profiles={profiles}
                activeProfile={activeProfile}
                onSwitch={handleSwitchProfile}
                onEdit={handleEditProfile}
                onDelete={handleDeleteProfile}
              />
            ) : (
              <ProjectList
                bindings={bindings}
                profiles={profiles}
                onRefresh={loadData}
              />
            )}
          </main>

          <StatusBar activeProfile={activeProfile} />
        </div>
      </div>

      {/* Profile Form Modal */}
      {showForm && (
        <ProfileForm
          profile={editingProfile}
          onClose={handleFormClose}
        />
      )}
    </div>
  );
}

export default App;
