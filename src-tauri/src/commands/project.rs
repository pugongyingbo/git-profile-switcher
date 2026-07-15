use crate::git::profile::{ProjectBinding, ProfileStore};
use std::fs;
use std::path::PathBuf;
use dirs;

#[tauri::command]
pub fn get_bindings() -> Vec<ProjectBinding> {
    let store = ProfileStore::new();
    store.get_bindings()
}

#[tauri::command]
pub fn set_binding(project_dir: String, profile_id: String, label: Option<String>) -> Result<(), String> {
    let store = ProfileStore::new();
    let binding = ProjectBinding {
        project_dir,
        profile_id,
        label,
    };
    store.set_binding(binding)
}

#[tauri::command]
pub fn remove_binding(project_dir: String) -> Result<(), String> {
    let store = ProfileStore::new();
    store.remove_binding(&project_dir)
}

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct ScannedProject {
    pub path: String,
    pub name: String,
    pub has_git: bool,
    pub current_user: Option<String>,
    pub current_email: Option<String>,
}

#[tauri::command]
pub fn scan_projects(directories: Vec<String>) -> Vec<ScannedProject> {
    let mut projects = Vec::new();

    for dir in directories {
        let path = PathBuf::from(&dir);
        if !path.exists() || !path.is_dir() {
            continue;
        }

        if let Ok(entries) = fs::read_dir(&path) {
            for entry in entries.flatten() {
                let entry_path = entry.path();
                if entry_path.is_dir() {
                    let git_dir = entry_path.join(".git");
                    if git_dir.exists() {
                        let name = entry_path
                            .file_name()
                            .and_then(|n| n.to_str())
                            .unwrap_or("")
                            .to_string();

                        let mut current_user = None;
                        let mut current_email = None;

                        // Try to read git config for this project
                        let git_config_path = entry_path.join(".git").join("config");
                        if let Ok(content) = fs::read_to_string(git_config_path) {
                            for line in content.lines() {
                                let trimmed = line.trim();
                                if trimmed.starts_with("name = ") {
                                    current_user = Some(
                                        trimmed
                                            .trim_start_matches("name = ")
                                            .trim()
                                            .to_string(),
                                    );
                                }
                                if trimmed.starts_with("email = ") {
                                    current_email = Some(
                                        trimmed
                                            .trim_start_matches("email = ")
                                            .trim()
                                            .to_string(),
                                    );
                                }
                            }
                        }

                        projects.push(ScannedProject {
                            path: entry_path.to_string_lossy().to_string(),
                            name,
                            has_git: true,
                            current_user,
                            current_email,
                        });
                    }
                }
            }
        }
    }

    projects
}
