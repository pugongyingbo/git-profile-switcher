use std::fs;
use std::path::PathBuf;
use serde::{Deserialize, Serialize};
use dirs;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Profile {
    pub id: String,
    pub label: String,
    pub name: String,
    pub email: String,
    pub ssh_key: Option<String>,
    pub gpg_key: Option<String>,
    pub color: Option<String>,
    pub created_at: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ProjectBinding {
    pub project_dir: String,
    pub profile_id: String,
    pub label: Option<String>,
}

pub struct ProfileStore {
    profiles_path: PathBuf,
    bindings_path: PathBuf,
}

impl ProfileStore {
    pub fn new() -> Self {
        let config_dir = dirs::config_dir()
            .expect("Failed to get config directory")
            .join("git-profile-switcher");

        if !config_dir.exists() {
            fs::create_dir_all(&config_dir).expect("Failed to create config directory");
        }

        Self {
            profiles_path: config_dir.join("profiles.json"),
            bindings_path: config_dir.join("bindings.json"),
        }
    }

    pub fn get_profiles(&self) -> Vec<Profile> {
        let content = fs::read_to_string(&self.profiles_path).unwrap_or_default();
        serde_json::from_str(&content).unwrap_or_default()
    }

    pub fn save_profiles(&self, profiles: &[Profile]) -> Result<(), String> {
        let json = serde_json::to_string_pretty(profiles).map_err(|e| e.to_string())?;
        fs::write(&self.profiles_path, json).map_err(|e| e.to_string())
    }

    pub fn add_profile(&self, profile: Profile) -> Result<(), String> {
        let mut profiles = self.get_profiles();
        profiles.push(profile);
        self.save_profiles(&profiles)
    }

    pub fn update_profile(&self, id: &str, updated: Profile) -> Result<(), String> {
        let mut profiles = self.get_profiles();
        if let Some(pos) = profiles.iter().position(|p| p.id == id) {
            profiles[pos] = updated;
            self.save_profiles(&profiles)
        } else {
            Err("Profile not found".to_string())
        }
    }

    pub fn delete_profile(&self, id: &str) -> Result<(), String> {
        let mut profiles = self.get_profiles();
        profiles.retain(|p| p.id != id);
        self.save_profiles(&profiles)?;

        // Also remove bindings
        let mut bindings = self.get_bindings();
        bindings.retain(|b| b.profile_id != id);
        self.save_bindings(&bindings)
    }

    pub fn get_bindings(&self) -> Vec<ProjectBinding> {
        let content = fs::read_to_string(&self.bindings_path).unwrap_or_default();
        serde_json::from_str(&content).unwrap_or_default()
    }

    pub fn save_bindings(&self, bindings: &[ProjectBinding]) -> Result<(), String> {
        let json = serde_json::to_string_pretty(bindings).map_err(|e| e.to_string())?;
        fs::write(&self.bindings_path, json).map_err(|e| e.to_string())
    }

    pub fn set_binding(&self, binding: ProjectBinding) -> Result<(), String> {
        let mut bindings = self.get_bindings();
        bindings.retain(|b| b.project_dir != binding.project_dir);
        bindings.push(binding);
        self.save_bindings(&bindings)
    }

    pub fn remove_binding(&self, project_dir: &str) -> Result<(), String> {
        let mut bindings = self.get_bindings();
        bindings.retain(|b| b.project_dir != project_dir);
        self.save_bindings(&bindings)
    }
}
