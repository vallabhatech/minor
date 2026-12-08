"use client";

import React, { useState } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import {
  InputField,
  SelectField,
  SwitchField,
} from "@/components/ui/FormControls";
import { PageHeader } from "@/components/ui/PageHeader";
import { useResearch } from "@/context/research-context";
import { INITIAL_SETTINGS } from "@/data/mock-research";
import type { CitationStyle, SynthesisTone } from "@/types/research";

export function SettingsView() {
  const { settings, updateSettings, resetDemoWorkspace } = useResearch();

  const [formState, setFormState] = useState(settings);
  const [savedBanner, setSavedBanner] = useState("");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(formState);
    setSavedBanner("Workspace preferences updated for this session.");
    window.setTimeout(() => setSavedBanner(""), 3000);
  };

  const handleResetDemo = () => {
    resetDemoWorkspace();
    setFormState(INITIAL_SETTINGS);
    setSavedBanner("Sample workspace restored to initial mock dataset.");
    window.setTimeout(() => setSavedBanner(""), 3000);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Preferences"
        title="Workspace Settings"
        description="Configure researcher profile, citation export formatting, and literature assistant grounding rules."
      />

      {savedBanner ? (
        <div
          role="status"
          aria-live="polite"
          className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>{savedBanner}</span>
        </div>
      ) : null}

      <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
        {/* Researcher Profile */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Researcher Profile</CardTitle>
              <CardDescription>
                Displayed in the workspace sidebar and citation attribution headers
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <InputField
              label="Full Name"
              value={formState.researcherName}
              onChange={(e) =>
                setFormState({ ...formState, researcherName: e.target.value })
              }
            />
            <InputField
              label="Institution / Lab"
              value={formState.institution}
              onChange={(e) =>
                setFormState({ ...formState, institution: e.target.value })
              }
            />
            <InputField
              label="Primary Discipline"
              value={formState.discipline}
              onChange={(e) =>
                setFormState({ ...formState, discipline: e.target.value })
              }
            />
            <InputField
              label="ORCID iD"
              value={formState.orcid}
              onChange={(e) =>
                setFormState({ ...formState, orcid: e.target.value })
              }
              hint="Format: 0000-0000-0000-0000"
            />
          </CardContent>
        </Card>

        {/* AI & Ingestion Defaults */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>AI Synthesis & Parsing Rules</CardTitle>
              <CardDescription>
                Control citation strictness, tone, and default PDF extraction behavior
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="max-w-sm">
              <SelectField
                label="Default Synthesis Tone"
                value={formState.synthesisTone}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    synthesisTone: e.target.value as SynthesisTone,
                  })
                }
                options={[
                  { value: "Concise Academic", label: "Concise Academic" },
                  {
                    value: "Detailed Peer Review",
                    label: "Detailed Peer Review",
                  },
                  { value: "Executive Brief", label: "Executive Brief" },
                ]}
              />
            </div>

            <div className="divide-y divide-gray-100 border-t border-gray-100">
              <SwitchField
                label="Strict Citation Grounding"
                description="Require every synthesized claim to anchor to a selected paper section"
                checked={formState.strictCitationGrounding}
                onChange={(checked) =>
                  setFormState({ ...formState, strictCitationGrounding: checked })
                }
              />
              <SwitchField
                label="Auto-Extract Tables & Footnotes on Upload"
                description="Parse multi-span headers and significance markers during PDF ingestion"
                checked={formState.autoExtractTables}
                onChange={(checked) =>
                  setFormState({ ...formState, autoExtractTables: checked })
                }
              />
              <SwitchField
                label="Auto-Generate Structured Brief"
                description="Produce initial thesis, methods, and limitations cards on new manuscripts"
                checked={formState.autoGenerateBrief}
                onChange={(checked) =>
                  setFormState({ ...formState, autoGenerateBrief: checked })
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Citation Exports */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Bibliographic Export Defaults</CardTitle>
              <CardDescription>
                Applied when copying citations from Library or Paper Workspace
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="max-w-sm">
              <SelectField
                label="Default Citation Format"
                value={formState.defaultCitationStyle}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    defaultCitationStyle: e.target.value as CitationStyle,
                  })
                }
                options={[
                  { value: "BibTeX", label: "BibTeX" },
                  { value: "APA 7th", label: "APA 7th Edition" },
                  { value: "IEEE", label: "IEEE" },
                  { value: "Chicago", label: "Chicago" },
                ]}
              />
            </div>
            <div className="border-t border-gray-100">
              <SwitchField
                label="Include Abstract in Bulk Exports"
                description="Append abstract field when exporting BibTeX collections"
                checked={formState.includeAbstractInExport}
                onChange={(checked) =>
                  setFormState({
                    ...formState,
                    includeAbstractInExport: checked,
                  })
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Actions & Mock Data Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-5 py-4">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={handleResetDemo}
              leftIcon={<RotateCcw className="h-4 w-4" />}
            >
              Restore Sample Dataset
            </Button>
            <span className="hidden text-xs text-gray-500 sm:inline">
              Session uses mock in-memory data
            </span>
          </div>

          <Button type="submit" variant="primary">
            Save Preferences
          </Button>
        </div>
      </form>
    </div>
  );
}
