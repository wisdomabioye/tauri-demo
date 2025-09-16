import { useEffect, useMemo, useState } from "react";
import { safeInvoke } from "./lib/tauri";

type SystemInfo = { os: string; arch: string; app_version: string };
type NoteMeta = { filename: string; preview: string };

export default function App() {
  const [sys, setSys] = useState<SystemInfo | null>(null);
  const [notes, setNotes] = useState<NoteMeta[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selected, setSelected] = useState<NoteMeta | null>(null);
  const [fullText, setFullText] = useState("");
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);
  const [theme, setTheme] = useState<"light"|"dark">(
    (localStorage.getItem("theme") as "light"|"dark") || "light"
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  const refresh = async () => {
    const s = await safeInvoke<SystemInfo>("get_system_info");
    setSys(s);
    const list = await safeInvoke<NoteMeta[]>("list_notes");
    setNotes(list || []);
  };

  useEffect(() => { refresh(); }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(n =>
      n.filename.toLowerCase().includes(q) || n.preview.toLowerCase().includes(q)
    );
  }, [notes, query]);

  const save = async () => {
    if (!content.trim()) return;
    setSaving(true);
    try {
      await safeInvoke<string>("save_note", { title, content });
      setTitle(""); setContent("");
      await refresh();
    } finally {
      setSaving(false);
    }
  };

  const openNote = async (n: NoteMeta) => {
    setSelected(n);
    const t = await safeInvoke<string>("read_note", { filename: n.filename });
    setFullText(t || "");
  };

  return (
    <div className="min-h-screen fade-in">
      <header className="sticky top-0 z-10 glass-header">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 gradient-blue-violet rounded-xl flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
                <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <div className="font-bold tracking-tight text-xl gradient-text-blue-violet">
                Lovely Notes
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Tauri Demo</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {sys && (
              <div className="hidden md:block text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
                {sys.os}/{sys.arch} · v{sys.app_version}
              </div>
            )}
            <button
              onClick={() => setTheme(t => (t === "light" ? "dark" : "light"))}
              className="btn-secondary flex items-center gap-2"
            >
              {theme === "dark" ? (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                </svg>
              )}
              <span className="hidden sm:inline">{theme === "dark" ? "Light" : "Dark"}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 grid md:grid-cols-3 gap-8">
        {/* Compose */}
        <section className="md:col-span-2 glass-card rounded-3xl p-6 slide-in">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-6 h-6 gradient-emerald-blue rounded-lg flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Create Note</h2>
          </div>
          <div className="grid gap-4">
            <input
              className="input-field text-lg font-medium"
              placeholder="Note title (optional)"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
            <textarea
              className="input-field min-h-[200px] text-base leading-relaxed resize-none"
              placeholder="What's on your mind? Write something meaningful..."
              value={content}
              onChange={e => setContent(e.target.value)}
            />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={save}
                  disabled={saving || !content.trim()}
                  className="btn-primary flex items-center gap-2"
                >
                  {saving ? (
                    <>
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Saving...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Save Note
                    </>
                  )}
                </button>
                <button
                  onClick={() => { setTitle(""); setContent(""); }}
                  className="btn-secondary flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                  Clear
                </button>
              </div>
              {content.trim() && (
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  {content.trim().split(/\s+/).length} words
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Notes List */}
        <aside className="glass-card rounded-3xl p-6 slide-in">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-6 h-6 gradient-violet-purple rounded-lg flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">My Notes</h2>
            <div className="ml-auto text-sm bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-2 py-1 rounded-full">
              {filtered.length}
            </div>
          </div>

          <div className="flex gap-2 mb-4">
            <div className="flex-1 relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
              </svg>
              <input
                className="input-field pl-10 w-full"
                placeholder="Search notes..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </div>
            <button
              onClick={refresh}
              className="btn-secondary p-2"
              title="Refresh notes"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          <div className="space-y-3 max-h-[450px] overflow-auto scrollbar-thin">
            {filtered.map((n, index) => (
              <div key={n.filename} className="fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                <button
                  onClick={() => openNote(n)}
                  className="note-card w-full text-left"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="font-semibold text-gray-800 dark:text-gray-100 truncate flex-1">
                      {n.filename.replace('.md', '')}
                    </div>
                    <div className="w-2 h-2 bg-emerald-400 rounded-full ml-2 flex-shrink-0"></div>
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed line-clamp-2">
                    {n.preview || "No preview available"}
                  </div>
                </button>
              </div>
            ))}
            {!filtered.length && (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm0 2h12v8H4V6z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="text-gray-500 dark:text-gray-400">
                  {query ? "No notes match your search" : "No notes yet"}
                </div>
                <div className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                  {query ? "Try a different search term" : "Create your first note above"}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Reader */}
        {selected && (
          <section className="md:col-span-3 glass-card rounded-3xl p-6 fade-in">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 gradient-blue-indigo rounded-lg flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm0 2h12v8H4V6z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">
                  {selected.filename.replace('.md', '')}
                </h3>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="btn-secondary flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                Close
              </button>
            </div>
            <div className="bg-white bg-opacity-50 dark:bg-gray-800 dark:bg-opacity-50 rounded-2xl p-6 border border-gray-200 border-opacity-50 dark:border-gray-700 dark:border-opacity-50">
              <pre className="whitespace-pre-wrap text-base leading-relaxed text-gray-700 dark:text-gray-200 font-mono">
                {fullText}
              </pre>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
