import { Alert } from "@/components/ui";
import { getConfig } from "@/lib/config";
import { madeUpOnly } from "@/lib/preview-access";

/** On the hosted preview only, where a family's details would be typed in (#113). */
export function PreviewNotice({ af = false }: { af?: boolean }) {
  if (!madeUpOnly(getConfig())) return null;
  return (
    <Alert kind="info">
      <span data-testid="preview-notice">
        {af
          ? "Dit is ’n toetsweergawe. Gebruik net opgemaakte name en besonderhede."
          : "This is a test version. Use only made-up names and details."}
      </span>
    </Alert>
  );
}
