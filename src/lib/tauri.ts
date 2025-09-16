import { invoke as tauriInvoke } from "@tauri-apps/api/core";

const LOCAL_KEY = "lovely-notes";

/**
 * Detect if we're inside Tauri runtime.
 */
export function isTauri(): boolean {
  return "__TAURI_IPC__" in window;
}

/**
 * Call a Tauri command, or fallback to localStorage when not in Tauri.
 */
export async function safeInvoke<T = unknown>(
  cmd: string,
  args: Record<string, unknown> = {}
): Promise<T | null> {
  if (isTauri()) {
    return await tauriInvoke<T>(cmd, args);
  }

  // ---- Browser fallbacks ----
  switch (cmd) {
    case "save_note": {
      const { title, content } = args as { title: string; content: string };
      const notes: Record<string, string> =
        JSON.parse(localStorage.getItem(LOCAL_KEY) || "{}");
      const name = title?.trim()
        ? `${title}.txt`
        : `note-${Date.now()}.txt`;
      notes[name] = content;
      localStorage.setItem(LOCAL_KEY, JSON.stringify(notes));
      return name as unknown as T;
    }
    case "list_notes": {
      const notes: Record<string, string> =
        JSON.parse(localStorage.getItem(LOCAL_KEY) || "{}");
      const out = Object.entries(notes).map(([filename, content]) => ({
        filename,
        preview: content.split("\n").slice(0, 2).join(" "),
      }));
      return out as unknown as T;
    }
    case "read_note": {
      const { filename } = args as { filename: string };
      const notes: Record<string, string> =
        JSON.parse(localStorage.getItem(LOCAL_KEY) || "{}");
      return (notes[filename] || "") as unknown as T;
    }
    case "get_system_info": {
      return {
        os: "Browser",
        arch: navigator.platform,
        app_version: "dev",
      } as unknown as T;
    }
    default:
      console.warn(`[Tauri] No fallback for command '${cmd}'`);
      return null;
  }
}
