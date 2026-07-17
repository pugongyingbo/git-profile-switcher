mod git;
mod ssh;
mod commands;

use tauri::Manager;
use tauri::tray::TrayIconBuilder;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            #[cfg(debug_assertions)]
            {
                let window = app.get_webview_window("main").unwrap();
                window.open_devtools();
            }

            // Create tray icon with custom icon
            let icon = app.default_window_icon().unwrap().clone();
            let _tray = TrayIconBuilder::new()
                .icon(icon)
                .tooltip("Git Profile Switcher")
                .build(app)?;

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::profile::get_profiles,
            commands::profile::add_profile,
            commands::profile::update_profile,
            commands::profile::delete_profile,
            commands::profile::get_active_profile,
            commands::profile::switch_profile,
            commands::project::get_bindings,
            commands::project::set_binding,
            commands::project::remove_binding,
            commands::project::scan_projects,
            commands::ssh::scan_ssh_keys,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
