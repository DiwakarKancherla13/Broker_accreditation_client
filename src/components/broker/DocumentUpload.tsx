import { CheckCircle2, FileText, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requiredDocs, type DocKey } from "@/lib/broker-mock-data";
import { cn } from "@/lib/utils";

export type UploadedFile = { name: string; url: string; type: string; file: File } | null;

type Props = {
  uploadedFiles: Record<DocKey, UploadedFile>;
  onUploadChange: (files: Record<DocKey, UploadedFile>) => void;
  onComplete: () => void;
};

export function DocumentUpload({ uploadedFiles, onUploadChange, onComplete }: Props) {
  const handleFile = (key: DocKey, file: File | null) => {
    if (!file) return;
    const prev = uploadedFiles[key];
    if (prev?.url) URL.revokeObjectURL(prev.url);
    onUploadChange({
      ...uploadedFiles,
      [key]: { name: file.name, url: URL.createObjectURL(file), type: file.type, file },
    });
  };

  const allDone = requiredDocs.every((d) => uploadedFiles[d.key]);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Broker Accreditation Validator
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Upload the four required documents to begin validation.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {requiredDocs.map((doc) => {
          const done = !!uploadedFiles[doc.key];
          return (
            <Card
              key={doc.key}
              className={cn(
                "relative overflow-hidden border-2 border-dashed p-6 transition-colors",
                done ? "border-primary/40 bg-primary/5" : "border-border hover:border-primary/40",
              )}
            >
              <label className="flex cursor-pointer flex-col items-start gap-3">
                <div className="flex w-full items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-md",
                        done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                      )}
                    >
                      {done ? <CheckCircle2 className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{doc.title}</p>
                      <p className="text-xs text-muted-foreground">{doc.description}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-2 flex w-full items-center gap-2 rounded-md bg-background/60 px-3 py-2 text-xs">
                  <Upload className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="truncate text-muted-foreground">
                    {uploadedFiles[doc.key]?.name ?? "Click to upload PDF, PNG, JPG"}
                  </span>
                </div>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  className="hidden"
                  onChange={(e) => handleFile(doc.key, e.target.files?.[0] ?? null)}
                />
              </label>
            </Card>
          );
        })}
      </div>

      <div className="mt-8 flex justify-end">
        <Button size="lg" disabled={!allDone} onClick={onComplete}>
          Extract Data
        </Button>
      </div>
    </div>
  );
}
