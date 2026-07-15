use std::fs;
use std::path::PathBuf;
use serde::{Deserialize, Serialize};
use dirs;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SshKey {
    pub name: String,
    pub path: String,
    pub pub_path: String,
    pub fingerprint: Option<String>,
    pub is_github: bool,
}

pub fn scan_ssh_keys() -> Vec<SshKey> {
    let ssh_dir = dirs::home_dir()
        .expect("Failed to get home directory")
        .join(".ssh");

    if !ssh_dir.exists() {
        return Vec::new();
    }

    let mut keys = Vec::new();

    if let Ok(entries) = fs::read_dir(&ssh_dir) {
        for entry in entries.flatten() {
            let path = entry.path();
            let name = path.file_name()
                .and_then(|n| n.to_str())
                .unwrap_or("")
                .to_string();

            // Look for .pub files (public keys)
            if name.ends_with(".pub") {
                let key_name = name.trim_end_matches(".pub").to_string();
                let private_key = ssh_dir.join(&key_name);

                // Check if private key exists
                if private_key.exists() {
                    // Try to read the public key to detect GitHub
                    let is_github = if let Ok(content) = fs::read_to_string(&path) {
                        content.contains("github.com") || content.contains("github")
                    } else {
                        false
                    };

                    keys.push(SshKey {
                        name: key_name,
                        path: private_key.to_string_lossy().to_string(),
                        pub_path: path.to_string_lossy().to_string(),
                        fingerprint: None,
                        is_github,
                    });
                }
            }
        }
    }

    keys
}
