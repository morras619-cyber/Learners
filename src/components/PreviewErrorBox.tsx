/** The box that shows a server error on the preview (see PreviewError.tsx). */
export function PreviewError({ text }: { text: string }) {
  return (
    <div
      role="alert"
      data-testid="preview-error"
      className="w-full rounded-xl border-2 border-dashed border-red-400 bg-red-50 p-4 text-left"
    >
      <p className="text-lg font-bold text-red-800">
        Test version only: this page had a server error.
      </p>
      <p className="text-sm text-red-800">Please send a screenshot of this box.</p>
      <pre className="mt-2 text-xs break-words whitespace-pre-wrap text-red-900">{text}</pre>
    </div>
  );
}
