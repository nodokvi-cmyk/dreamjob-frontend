import { FormAlert } from "@/components/form/FormAlert";
import { Button } from "@/components/ui/button";

export function RestoredDraftNotice({ onDiscard }: { onDiscard: () => void }) {
  return (
    <FormAlert tone="info" message="We brought back text you had not saved.">
      <Button type="button" variant="outline" size="sm" onClick={onDiscard} className="mt-1">
        Discard
        <span className="sr-only"> the brought-back text</span>
      </Button>
    </FormAlert>
  );
}
