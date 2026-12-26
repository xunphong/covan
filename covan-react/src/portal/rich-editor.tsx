import { useRef } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { faBold, faItalic, faListOl, faListUl, faRotateLeft, faRotateRight } from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { Fa } from "@/portal/fa";
import { contentToHtml } from "@/lib/rich-text";

// Trình soạn nội dung bài tập: in đậm, in nghiêng, danh sách, hoàn tác.
const EXTENSIONS = [
  StarterKit.configure({
    heading: false,
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    link: false,
    underline: false,
    strike: false,
    dropcursor: false,
    gapcursor: false,
  }),
];

type Tool = { label: string; icon: IconDefinition; run: () => void; active?: boolean; disabled?: boolean };

export function RichEditor({ value, onChange, ariaLabel }: { value: string; onChange: (html: string) => void; ariaLabel: string }) {
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const editor = useEditor({
    extensions: EXTENSIONS,
    content: contentToHtml(value),
    editorProps: {
      attributes: { class: "hw-editor-content", role: "textbox", "aria-multiline": "true", "aria-label": ariaLabel },
    },
    onUpdate: ({ editor: e }) => onChangeRef.current(e.isEmpty ? "" : e.getHTML()),
  });

  const format = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      if (!e) return null;
      return {
        bold: e.isActive("bold"),
        italic: e.isActive("italic"),
        bullet: e.isActive("bulletList"),
        ordered: e.isActive("orderedList"),
        undo: e.can().undo(),
        redo: e.can().redo(),
      };
    },
  });

  if (!editor) return <div className="hw-editor" />;

  const tools: Tool[] = [
    { label: "In đậm", icon: faBold, active: format?.bold, run: () => editor.chain().focus().toggleBold().run() },
    { label: "In nghiêng", icon: faItalic, active: format?.italic, run: () => editor.chain().focus().toggleItalic().run() },
    { label: "Danh sách chấm", icon: faListUl, active: format?.bullet, run: () => editor.chain().focus().toggleBulletList().run() },
    { label: "Danh sách số", icon: faListOl, active: format?.ordered, run: () => editor.chain().focus().toggleOrderedList().run() },
    { label: "Hoàn tác", icon: faRotateLeft, disabled: !format?.undo, run: () => editor.chain().focus().undo().run() },
    { label: "Làm lại", icon: faRotateRight, disabled: !format?.redo, run: () => editor.chain().focus().redo().run() },
  ];

  return (
    <div className="hw-editor">
      <div className="hw-editor-bar" role="toolbar" aria-label="Định dạng nội dung">
        {tools.map((t) => (
          <button
            key={t.label}
            type="button"
            title={t.label}
            aria-label={t.label}
            aria-pressed={t.active}
            disabled={t.disabled}
            className="hw-editor-tool"
            onClick={t.run}
          >
            <Fa icon={t.icon} size={13} />
          </button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
