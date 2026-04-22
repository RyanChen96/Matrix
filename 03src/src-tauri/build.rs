use tauri_build::Attributes;

fn main() {
  let mut attrs = Attributes::new();
  attrs = attrs.icon(None);
  tauri_build::build_with_attributes(attrs).expect("tauri-build failed")
}
