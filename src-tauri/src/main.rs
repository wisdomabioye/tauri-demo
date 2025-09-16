#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::Serialize;
use tauri::Manager;
use std::{fs, path::PathBuf, io::Write};
use chrono::Utc;

/// Struct to send system info back to the frontend
#[derive(Serialize)]
struct SystemInfo {
    os: String,
    arch: String,
    app_version: String,
}

/// Struct for notes list
#[derive(Serialize)]
struct NoteMeta {
    filename: String,
    preview: String,
}

/// Helper: resolve app data directory
fn notes_dir(app_handle: &tauri::AppHandle) -> PathBuf {
    let dir = app_handle
        .path()
        .app_data_dir()
        .expect("Failed to resolve app data dir");
    fs::create_dir_all(&dir).ok();
    dir
}

#[tauri::command]
fn get_system_info(app_handle: tauri::AppHandle) -> SystemInfo {
    SystemInfo {
        os: std::env::consts::OS.to_string(),
        arch: std::env::consts::ARCH.to_string(),
        app_version: app_handle.package_info().version.to_string(),
    }
}

#[tauri::command]
fn save_note(
    app_handle: tauri::AppHandle,
    title: String,
    content: String,
) -> Result<String, String> {
    let mut path = notes_dir(&app_handle);
    let sanitized = title
        .trim()
        .replace(|c: char| !c.is_ascii() || "/\\:?*\"<>|".contains(c), "_");

    let name = if sanitized.is_empty() {
        format!("note-{}.txt", Utc::now().format("%Y%m%d-%H%M%S"))
    } else {
        format!("{sanitized}.txt")
    };

    path.push(name.clone());
    let mut f = fs::File::create(&path).map_err(|e| e.to_string())?;
    f.write_all(content.as_bytes()).map_err(|e| e.to_string())?;

    Ok(name)
}

#[tauri::command]
fn list_notes(app_handle: tauri::AppHandle) -> Result<Vec<NoteMeta>, String> {
    let dir = notes_dir(&app_handle);
    let mut out = vec![];

    for entry in fs::read_dir(&dir).map_err(|e| e.to_string())? {
        let entry = entry.map_err(|e| e.to_string())?;
        let path = entry.path();
        if path.is_file() && path.extension().and_then(|s| s.to_str()) == Some("txt") {
            let filename = path.file_name().unwrap().to_string_lossy().to_string();
            let preview = fs::read_to_string(&path).unwrap_or_default();
            let preview = preview
                .lines()
                .take(2)
                .collect::<Vec<_>>()
                .join(" ");
            out.push(NoteMeta { filename, preview });
        }
    }

    out.sort_by(|a, b| a.filename.cmp(&b.filename));
    Ok(out)
}

#[tauri::command]
fn read_note(app_handle: tauri::AppHandle, filename: String) -> Result<String, String> {
    let mut path = notes_dir(&app_handle);
    path.push(filename);
    fs::read_to_string(path).map_err(|e| e.to_string())
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            get_system_info,
            save_note,
            list_notes,
            read_note
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
