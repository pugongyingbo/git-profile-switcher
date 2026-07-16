use std::fs;
use std::path::PathBuf;
use dirs;

pub struct GitConfig {
    path: PathBuf,
}

impl GitConfig {
    pub fn global() -> Self {
        let home = dirs::home_dir().expect("Failed to get home directory");
        Self {
            path: home.join(".gitconfig"),
        }
    }

    pub fn read(&self) -> String {
        fs::read_to_string(&self.path).unwrap_or_default()
    }

    pub fn write(&self, content: &str) -> Result<(), String> {
        fs::write(&self.path, content).map_err(|e| e.to_string())
    }

    pub fn get_user_field(&self, field: &str) -> String {
        let content = self.read();
        let field_name = field.strip_prefix("user.").unwrap_or(field);
        let mut in_user_section = false;

        for line in content.lines() {
            let trimmed = line.trim();

            if trimmed == "[user]" {
                in_user_section = true;
                continue;
            }

            if trimmed.starts_with('[') && in_user_section {
                in_user_section = false;
                continue;
            }

            if in_user_section {
                if let Some(value) = trimmed.strip_prefix(&format!("{} = ", field_name)) {
                    return value.trim().trim_matches('"').to_string();
                }
            }
        }
        String::new()
    }

    pub fn set_user_field(&self, field: &str, value: &str) -> Result<(), String> {
        let mut content = self.read();
        let pattern = format!("{} = ", field);
        let new_line = format!("{}\"{}\"", pattern, value);

        if content.contains(&pattern) {
            let lines: Vec<String> = content
                .lines()
                .map(|line| {
                    if line.trim().starts_with(&pattern) {
                        new_line.clone()
                    } else {
                        line.to_string()
                    }
                })
                .collect();
            content = lines.join("\n");
        } else {
            if !content.ends_with('\n') {
                content.push('\n');
            }
            content.push_str(&new_line);
            content.push('\n');
        }

        self.write(&content)
    }

    pub fn get_includeif_section(&self, dir: &str) -> Option<String> {
        let content = self.read();
        let marker_start = "# >> git-profile >>";
        let marker_end = "# << git-profile <<";

        if let Some(start) = content.find(marker_start) {
            if let Some(end) = content.find(marker_end) {
                let section = &content[start..end];
                if section.contains(dir) {
                    return Some(section.to_string());
                }
            }
        }
        None
    }
}
