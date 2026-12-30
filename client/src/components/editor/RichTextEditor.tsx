import { useEffect, useState } from "react";
import { BubbleMenu, EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import { EditorToolbar } from "./EditorToolbar";
import { SlashCommandMenu, type SlashCommandItem } from "./SlashCommandMenu";

interface RichTextEditorProps {
  pageId: string;
  initialContent: Record<string, unknown>;
  onChangeJson: (json: Record<string, unknown>) => void;
}

export function RichTextEditor({
  pageId,
  initialContent,
  onChangeJson,
}: RichTextEditorProps) {
  const [slashState, setSlashState] = useState<{
    open: boolean;
    query: string;
    from: number;
  }>({ open: false, query: "", from: 0 });

  const editor = useEditor(
    {
      extensions: [
        StarterKit.configure({
          heading: { levels: [1, 2, 3] },
        }),
        Underline,
        Link.configure({
          openOnClick: false,
          HTMLAttributes: {
            rel: "noopener noreferrer nofollow",
            target: "_blank",
          },
        }),
        TaskList,
        TaskItem.configure({ nested: true }),
        Placeholder.configure({
          placeholder: "Start writing, or type / for blocks...",
        }),
      ],
      content: initialContent,
      onUpdate: ({ editor: ed }) => {
        onChangeJson(ed.getJSON() as Record<string, unknown>);

        // Detect lightweight "/" slash trigger at end of current text before cursor
        const { from } = ed.state.selection;
        const textBefore = ed.state.doc.textBetween(
          Math.max(0, from - 32),
          from,
          "\n",
          " "
        );
        const match = textBefore.match(/(?:^|\s)\/([a-zA-Z0-9]*)$/);
        if (match) {
          setSlashState({
            open: true,
            query: match[1] ?? "",
            from: from - (match[1]?.length ?? 0) - 1,
          });
        } else {
          setSlashState((prev) => (prev.open ? { ...prev, open: false } : prev));
        }
      },
    },
    [pageId]
  );

  useEffect(() => {
    setSlashState({ open: false, query: "", from: 0 });
  }, [pageId]);

  const handleSlashSelect = (item: SlashCommandItem) => {
    if (!editor) return;
    const to = editor.state.selection.from;
    editor.chain().focus().deleteRange({ from: slashState.from, to }).run();
    item.action(editor);
    setSlashState({ open: false, query: "", from: 0 });
  };

  if (!editor) return null;

  return (
    <div className="notely-editor relative">
      {/* Persistent compact toolbar */}
      <div className="mb-5 flex items-center justify-between gap-2 overflow-x-auto pb-1">
        <EditorToolbar editor={editor} />
      </div>

      {/* Floating selection toolbar */}
      <BubbleMenu
        editor={editor}
        tippyOptions={{ duration: 140 }}
        className="z-30"
      >
        <EditorToolbar editor={editor} />
      </BubbleMenu>

      {/* Slash command menu */}
      {slashState.open && (
        <div className="sticky top-2 z-40 mb-3">
          <SlashCommandMenu
            query={slashState.query}
            onSelect={handleSlashSelect}
            onClose={() => setSlashState((prev) => ({ ...prev, open: false }))}
          />
        </div>
      )}

      <EditorContent editor={editor} />
    </div>
  );
}
