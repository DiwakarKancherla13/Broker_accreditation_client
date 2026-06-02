import { useEffect, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

type Props = { url: string; width: number };

export function PdfViewer({ url, width }: Props) {
  const [numPages, setNumPages] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    setNumPages(0);
  }, [url]);

  return (
    <div className="h-full w-full overflow-auto bg-muted/20 p-3">
      <Document
        file={url}
        onLoadSuccess={({ numPages }) => setNumPages(numPages)}
        onLoadError={(e) => setError(e.message)}
        loading={<div className="p-6 text-sm text-muted-foreground">Loading document…</div>}
      >
        {Array.from({ length: numPages }, (_, i) => (
          <div key={i} className="mb-3 flex justify-center">
            <div className="overflow-hidden rounded-md border bg-white shadow-sm">
              <Page
                pageNumber={i + 1}
                width={width}
                renderAnnotationLayer={false}
                renderTextLayer={false}
              />
            </div>
          </div>
        ))}
      </Document>
      {error && (
        <div className="p-4 text-sm text-destructive">Failed to load PDF: {error}</div>
      )}
    </div>
  );
}
