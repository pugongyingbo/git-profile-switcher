use crate::git::config::GitConfig;
use crate::git::profile::{Profile, ProfileStore};
use crate::ssh::scan_ssh_keys;
use std::time::{SystemTime, UNIX_EPOCH};

#[tauri::command]
pub fn get_profiles() -> Vec<Profile> {
    let store = ProfileStore::new();
    let mut profiles = store.get_profiles();
    
    // If no profiles exist, auto-create from current git config
    if profiles.is_empty() {
        let git_config = GitConfig::global();
        let name = git_config.get_user_field("user.name");
        let email = git_config.get_user_field("user.email");
        
        if !name.is_empty() && !email.is_empty() {
            // Find matching SSH key
            let ssh_keys = scan_ssh_keys();
            let matching_ssh = ssh_keys.iter().find(|k| {
                // Try to match by email in the key comment or by common naming
                k.name.contains("github") || k.name.contains("gitlab")
            });
            
            let id = uuid::Uuid::new_v4().to_string()[..8].to_string();
            let now = SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .unwrap()
                .as_secs();
            
            let profile = Profile {
                id,
                label: format!("{} ({})", name, email),
                name,
                email,
                ssh_key: matching_ssh.map(|k| k.path.clone()),
                gpg_key: None,
                color: Some("blue".to_string()),
                created_at: now,
            };
            
            if let Ok(_) = store.add_profile(profile.clone()) {
                profiles.push(profile);
            }
        }
    }
    
    profiles
}

#[tauri::command]
pub fn add_profile(
    label: String,
    name: String,
    email: String,
    ssh_key: Option<String>,
    gpg_key: Option<String>,
    color: Option<String>,
) -> Result<Profile, String> {
    let store = ProfileStore::new();
    let id = uuid::Uuid::new_v4().to_string()[..8].to_string();
    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs();

    let profile = Profile {
        id,
        label,
        name,
        email,
        ssh_key,
        gpg_key,
        color,
        created_at: now,
    };

    store.add_profile(profile.clone())?;
    Ok(profile)
}

#[tauri::command]
pub fn update_profile(
    id: String,
    label: String,
    name: String,
    email: String,
    ssh_key: Option<String>,
    gpg_key: Option<String>,
    color: Option<String>,
) -> Result<Profile, String> {
    let store = ProfileStore::new();
    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs();

    let profile = Profile {
        id: id.clone(),
        label,
        name,
        email,
        ssh_key,
        gpg_key,
        color,
        created_at: now,
    };

    store.update_profile(&id, profile.clone())?;
    Ok(profile)
}

#[tauri::command]
pub fn delete_profile(id: String) -> Result<(), String> {
    let store = ProfileStore::new();
    store.delete_profile(&id)
}

#[tauri::command]
pub fn get_active_profile() -> Option<Profile> {
    let git_config = GitConfig::global();
    let name = git_config.get_user_field("user.name");
    let email = git_config.get_user_field("user.email");

    if name.is_empty() && email.is_empty() {
        return None;
    }

    let store = ProfileStore::new();
    let profiles = store.get_profiles();

    profiles
        .iter()
        .find(|p| p.name == name && p.email == email)
        .cloned()
}

#[tauri::command]
pub fn switch_profile(id: String) -> Result<Profile, String> {
    let store = ProfileStore::new();
    let profiles = store.get_profiles();

    let profile = profiles
        .iter()
        .find(|p| p.id == id)
        .cloned()
        .ok_or("Profile not found")?;

    let git_config = GitConfig::global();
    git_config.set_user_field("user.name", &profile.name)?;
    git_config.set_user_field("user.email", &profile.email)?;

    Ok(profile)
}
