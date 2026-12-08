import React, { Suspense } from "react";
import { WorkspaceView } from "@/components/views/WorkspaceView";

export default function WorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-sm text-gray-500">
          Loading Paper Workspace...
        </div>
      }
    >
      <WorkspaceView />
    </Suspense>
  );
}
