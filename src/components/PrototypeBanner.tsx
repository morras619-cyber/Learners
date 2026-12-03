/**
 * Must be shown on any screen that displays curriculum content whose status is
 * not "approved". No teacher has reviewed the content yet.
 */
export function PrototypeBanner() {
  return (
    <div
      role="note"
      className="w-full bg-amber-100 px-4 py-2 text-center text-sm font-semibold text-amber-950"
    >
      Prototype - content not yet teacher-reviewed
    </div>
  );
}
