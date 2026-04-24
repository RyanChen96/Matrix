fn main() {
  std::env::set_var("TAURI_WINRES_NO_ICON", "true");
  tauri_build::build()
}
