"use client";

import { useState } from "react";
import { FileButtons } from "@/components/applications/ApplicationFiles";
import { getPublicationFile } from "@/services/publications.service";

interface BoardFilesProps {
  publicationId: string;
  hasCv: boolean;
  hasCoverLetter: boolean;
}

export function BoardFiles({ publicationId, hasCv, hasCoverLetter }: BoardFilesProps) {
  const [error, setError] = useState<string | null>(null);
  if (!hasCv && !hasCoverLetter) return null;
  return (
    <div className="flex flex-col gap-2 sm:items-end">
      <div className="flex flex-wrap gap-2 sm:justify-end">
        <FileButtons
          hasCv={hasCv}
          hasCoverLetter={hasCoverLetter}
          loadCv={() => getPublicationFile(publicationId, "cv")}
          loadCoverLetter={() => getPublicationFile(publicationId, "coverLetter")}
          onError={setError}
        />
      </div>
      {error ? (
        <p role="alert" className="max-w-xs text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
