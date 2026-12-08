import React, { Suspense } from "react";
import { LibraryView } from "@/components/views/LibraryView";

export default function LibraryPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-sm text-gray-500">
          Loading Paper Library...
        </div>
      }
    >
      <LibraryView />
    </Suspense>
  );
}
