use crate::ssh::SshKey;

#[tauri::command]
pub fn scan_ssh_keys() -> Vec<SshKey> {
    crate::ssh::scan_ssh_keys()
}
