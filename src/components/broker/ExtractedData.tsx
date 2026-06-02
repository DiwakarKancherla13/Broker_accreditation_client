import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { type DocKey } from "@/lib/broker-mock-data";
import type { UploadedFile } from "./DocumentUpload";
import { PdfViewer } from "./PdfViewer";

type Props = {
  uploadedFiles: Record<DocKey, UploadedFile>;
  extracted: Record<string, unknown>;
  onContinue: () => void;
  onBack: () => void;
};

function humanize(key: string) {
  return key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function renderValue(value: unknown): React.ReactNode {
  if (value === null || value === undefined || value === "") {
    return <span className="font-mono text-sm text-muted-foreground">—</span>;
  }
  if (Array.isArray(value)) {
    if (value.every((v) => typeof v === "string")) {
      return (
        <div className="flex flex-wrap gap-1.5">
          {value.map((v, i) => (
            <Badge key={i} variant="secondary" className="font-normal">
              {v}
            </Badge>
          ))}
        </div>
      );
    }
    return (
      <div className="space-y-2">
        {value.map((v, i) => (
          <div key={i} className="rounded-md border bg-muted/30 p-3">
            {typeof v === "object" && v !== null
              ? renderObject(v as Record<string, unknown>)
              : String(v)}
          </div>
        ))}
      </div>
    );
  }
  if (value && typeof value === "object") {
    return renderObject(value as Record<string, unknown>);
  }
  return <span className="font-mono text-sm text-foreground">{String(value)}</span>;
}

function renderObject(obj: Record<string, unknown>) {
  return (
    <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
      {Object.entries(obj).map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="text-xs uppercase tracking-wide text-muted-foreground">{humanize(k)}</dt>
          <dd className="mt-0.5 break-words text-sm text-foreground">{renderValue(v)}</dd>
        </div>
      ))}
    </dl>
  );
}

function DocumentPreview({ file, docLabel }: { file: UploadedFile; docLabel: string }) {
  const isPdf = file?.type === "application/pdf" || file?.name.toLowerCase().endsWith(".pdf");
  const isImage = file?.type.startsWith("image/");

  return (
    <Card className="flex h-[720px] flex-col overflow-hidden lg:sticky lg:top-4">
      <CardHeader className="border-b bg-muted/30 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
            <FileText className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <CardTitle className="text-sm font-medium">{docLabel}</CardTitle>
            <p className="truncate text-xs text-muted-foreground">{file?.name ?? "No file"}</p>
          </div>
          {file && (
            <a
              href={file.url}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-primary hover:underline"
            >
              Open
            </a>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden bg-muted/10 p-0">
        {file && isPdf && <PdfViewer url={file.url} width={420} />}
        {file && isImage && (
          <div className="h-full w-full overflow-auto">
            <img src={file.url} alt={docLabel} className="w-full" />
          </div>
        )}
        {file && !isPdf && !isImage && (
          <div className="flex h-full items-center justify-center p-6 text-center text-sm text-muted-foreground">
            Preview not available for this file type.{" "}
            <a href={file.url} target="_blank" rel="noreferrer" className="ml-1 text-primary hover:underline">
              Download
            </a>
          </div>
        )}
        {!file && (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No document uploaded
          </div>
        )}
      </CardContent>
    </Card>
  );
}

const SECTIONS = [
  { id: "ABN" as const, label: "ABN Document" },
  { id: "BROKER" as const, label: "Broker Application" },
  { id: "CRN" as const, label: "CRN Document" },
  { id: "CCG" as const, label: "CCG Document" },
] as const;

export function ExtractedData({ uploadedFiles, extracted, onContinue, onBack }: Props) {
  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Extracted Data</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Structured data extracted from the uploaded documents.
          </p>
        </div>
        <Badge variant="secondary" className="gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          4 documents processed
        </Badge>
      </div>

      <Tabs defaultValue="ABN" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          {SECTIONS.map((s) => (
            <TabsTrigger key={s.id} value={s.id}>
              {s.id}
            </TabsTrigger>
          ))}
        </TabsList>
        {SECTIONS.map((s) => {
          const sectionData = (extracted?.[s.id] ?? {}) as Record<string, unknown>;
          return (
            <TabsContent key={s.id} value={s.id} className="mt-4">
              <div className="grid gap-4 lg:grid-cols-5">
                <div className="lg:col-span-2">
                  <DocumentPreview file={uploadedFiles[s.id]} docLabel={s.label} />
                </div>
                <div className="lg:col-span-3">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">{s.label} — Extracted Data</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {Object.keys(sectionData).length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                          No data extracted for this document.
                        </p>
                      ) : (
                        renderObject(sectionData)
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>
          );
        })}
      </Tabs>

      <div className="mt-8 flex justify-between">
        <Button variant="outline" onClick={onBack}>
          Back
        </Button>
        <Button size="lg" onClick={onContinue}>
          Run Validation Agents
        </Button>
      </div>
    </div>
  );
}
