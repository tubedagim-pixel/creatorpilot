"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  Send,
  Lightbulb,
  FileText,
  Hash,
  Tags,
  Type,
  Layers,
} from "lucide-react";
import { useWorkspace } from "@/context/workspace-context";
import type { AiGenerationType, AiTone } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DemoBadge, IntegrationNoticeBanner } from "@/components/ui/demo-badge";
import { useToast } from "@/components/ui/toast";

const TONES: AiTone[] = [
  "Professional",
  "Educational",
  "Entertaining",
  "Casual",
  "Informative",
];

function extractKeywords(text: string): string[] {
  const stopWords = new Set([
    "the", "and", "for", "with", "that", "this", "from", "into", "your",
    "about", "how", "what", "when", "where", "which", "using", "video",
    "youtube", "channel", "will", "have", "more", "than", "also", "over",
  ]);
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stopWords.has(w));
  return Array.from(new Set(words)).slice(0, 10);
}

function buildDemoTitles(topic: string, tone: AiTone, seed: number): string[] {
  const clean = topic.split(/[.!?\n]/)[0]?.trim().slice(0, 58) || "Your Video Topic";
  const prefixByTone: Record<AiTone, string[]> = {
    Professional: [
      `${clean}: Complete Production Breakdown`,
      `How to Master ${clean} Step by Step`,
      `${clean} — Practical Architecture & Workflow`,
      `Key Lessons From ${clean}`,
      `${clean}: What Actually Matters in Practice`,
    ],
    Educational: [
      `${clean} Explained Clearly (Full Guide)`,
      `Learn ${clean}: Core Concepts & Examples`,
      `Step-by-Step Walkthrough: ${clean}`,
      `Understanding ${clean} From Scratch`,
      `${clean}: Common Mistakes & How to Avoid Them`,
    ],
    Entertaining: [
      `We Tested ${clean} — Here Is What Happened`,
      `The Real Story Behind ${clean}`,
      `Trying ${clean} From Start to Finish`,
      `Why Everyone Is Talking About ${clean}`,
      `${clean}: Fast Breakdown & Highlights`,
    ],
    Casual: [
      `Let's Talk About ${clean}`,
      `My Honest Setup for ${clean}`,
      `How I Approach ${clean} Day to Day`,
      `Quick Walkthrough: ${clean}`,
      `${clean} — Notes From My Workflow`,
    ],
    Informative: [
      `${clean}: Key Facts & Takeaways`,
      `Everything Covered in ${clean}`,
      `${clean} Overview: What You Need to Know`,
      `Detailed Guide to ${clean}`,
      `Breaking Down ${clean}`,
    ],
  };

  const list = prefixByTone[tone];
  const offset = seed % list.length;
  return [...list.slice(offset), ...list.slice(0, offset)];
}

export default function AiStudioPage() {
  const router = useRouter();
  const { toast } = useToast();
  const {
    channels,
    settings,
    integrations,
    aiGenerations,
    recordAiGeneration,
    sendDraftToUpload,
  } = useWorkspace();

  const [selectedChannelId, setSelectedChannelId] = React.useState<string>(
    channels[0]?.id ?? ""
  );
  const [tone, setTone] = React.useState<AiTone>(settings.aiDefaultTone);
  const [sourceInput, setSourceInput] = React.useState(
    "Step-by-step walkthrough of automating multi-channel YouTube uploads, custom thumbnails, and scheduled releases without keeping a browser tab open."
  );
  const [activeTab, setActiveTab] = React.useState<AiGenerationType>("metadata_package");
  const [regenSeed, setRegenSeed] = React.useState(0);

  // Editable outputs (user always reviews and approves before saving/sending)
  const [titleOptions, setTitleOptions] = React.useState<string[]>([]);
  const [selectedTitle, setSelectedTitle] = React.useState("");
  const [descriptionOutput, setDescriptionOutput] = React.useState("");
  const [tagsOutput, setTagsOutput] = React.useState<string[]>([]);
  const [newTagInput, setNewTagInput] = React.useState("");
  const [hashtagsOutput, setHashtagsOutput] = React.useState<string[]>([]);
  const [ideasOutput, setIdeasOutput] = React.useState<string[]>([]);
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  const selectedChannel = channels.find((c) => c.id === selectedChannelId);

  const runGeneration = (type: AiGenerationType, nextSeed = regenSeed) => {
    const trimmed = sourceInput.trim();
    if (!trimmed && type !== "content_ideas") {
      toast({
        title: "Source topic or transcript required",
        description:
          "Enter your video topic, outline, or transcript so AI Studio does not invent claims.",
        variant: "warning",
      });
      return;
    }

    const keywords = extractKeywords(trimmed || selectedChannel?.niche || "creator workflow");
    const titles = buildDemoTitles(trimmed, tone, nextSeed);
    const channelLabel = selectedChannel?.channelName ?? "your channel";

    if (type === "titles" || type === "metadata_package") {
      setTitleOptions(titles);
      setSelectedTitle(titles[0]);
    }

    if (type === "description" || type === "metadata_package") {
      const kwLine =
        keywords.length > 0 ? keywords.slice(0, 5).join(", ") : "youtube workflow";
      const desc = [
        `${trimmed}`,
        "",
        `Tone: ${tone} | Channel: ${channelLabel}`,
        "",
        "In this video (based strictly on your provided notes):",
        `• Core focus: ${trimmed.split(/[.!?]/)[0] || trimmed}`,
        `• Key topics: ${kwLine}`,
        "",
        "Chapters (edit timestamps before publishing):",
        "00:00 Overview",
        "02:15 Setup & Walkthrough",
        "07:40 Key Takeaways",
      ].join("\n");
      setDescriptionOutput(desc);
    }

    if (type === "tags" || type === "metadata_package") {
      const channelTag = selectedChannel?.channelName.toLowerCase() ?? "creator";
      const generatedTags = Array.from(
        new Set([
          ...keywords.slice(0, 7),
          tone.toLowerCase(),
          channelTag,
          "youtube automation",
        ])
      ).slice(0, 10);
      setTagsOutput(generatedTags);
    }

    if (type === "hashtags" || type === "metadata_package") {
      const hashes = Array.from(
        new Set(
          keywords
            .slice(0, 4)
            .map((k) => `#${k.replace(/[^a-z0-9]/gi, "")}`)
            .concat(["#YouTubeCreator", "#CreatorPilot"])
        )
      ).slice(0, 5);
      setHashtagsOutput(hashes);
    }

    if (type === "content_ideas") {
      const niche = selectedChannel?.niche ?? "Creator Productivity";
      const focus = trimmed ? ` around "${trimmed.slice(0, 50)}"` : "";
      const ideas = [
        `${niche}: 5 Practical Benchmarks${focus}`,
        `Behind the Scenes: How ${channelLabel} Plans Weekly Uploads`,
        `Beginner Mistakes to Avoid in ${niche} (${tone} Breakdown)`,
        `Full Tooling Checklist for ${niche} in 2026`,
        `Q&A + Live Audit: Audience Questions on ${niche}`,
      ];
      setIdeasOutput(ideas);
    }

    recordAiGeneration({
      channelId: selectedChannelId || null,
      videoId: null,
      generationType: type,
      tone,
      inputText: trimmed || selectedChannel?.niche || "Channel niche ideas",
      outputText:
        type === "titles"
          ? titles.join("\n")
          : type === "content_ideas"
          ? `Generated 5 ideas for ${channelLabel}`
          : `${titles[0]}\nTags: ${keywords.join(", ")}`,
    });

    toast({
      title: integrations.openAiConfigured
        ? "Metadata generated"
        : "Demo metadata preview generated",
      description: "Review and edit all text carefully before applying to a video.",
      variant: "success",
    });
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      toast({ title: "Copy failed", variant: "error" });
    }
  };

  const handleSendToUpload = () => {
    sendDraftToUpload({
      title: selectedTitle || titleOptions[0] || "",
      description: descriptionOutput,
      tags: tagsOutput,
      hashtags: hashtagsOutput,
      channelId: selectedChannelId || undefined,
    });
    router.push("/upload");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight">AI Studio</h1>
            <DemoBadge
              label={integrations.openAiConfigured ? "OpenAI Ready" : "Demo Preview"}
            />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Generate, review, and refine titles, descriptions, tags, hashtags, and video ideas from your source notes.
          </p>
        </div>

        {(selectedTitle || descriptionOutput || tagsOutput.length > 0) && (
          <Button onClick={handleSendToUpload}>
            <Send className="h-4 w-4" />
            Send Approved Draft to Uploader
          </Button>
        )}
      </div>

      {!integrations.openAiConfigured && (
        <IntegrationNoticeBanner
          title="OpenAI API Not Connected Yet"
          setupStage="Stage 4 Server-Side OpenAI"
          description="Live GPT metadata generation runs securely via Next.js route handlers once OPENAI_API_KEY is configured in Stage 4. Today's preview derives structured suggestions locally from your exact input without inventing video claims."
        />
      )}

      {/* Source Context & Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Source Material &amp; Tone</CardTitle>
          <CardDescription>
            Paste your video topic, outline, or transcript. CreatorPilot will only base suggestions on what you supply.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Target Channel
              </label>
              <Select value={selectedChannelId} onValueChange={setSelectedChannelId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose channel" />
                </SelectTrigger>
                <SelectContent>
                  {channels.map((ch) => (
                    <SelectItem key={ch.id} value={ch.id}>
                      {ch.channelName} ({ch.channelHandle})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Tone Selection
              </label>
              <Select value={tone} onValueChange={(v) => setTone(v as AiTone)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TONES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Video Topic, Summary, or Transcript
            </label>
            <Textarea
              value={sourceInput}
              onChange={(e) => setSourceInput(e.target.value)}
              placeholder="Paste your transcript, bullet points, or topic summary here..."
              className="min-h-[110px]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] text-muted-foreground">
              Always review and approve AI-generated metadata before uploading or publishing.
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  const next = regenSeed + 1;
                  setRegenSeed(next);
                  runGeneration(activeTab, next);
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Regenerate
              </Button>
              <Button type="button" onClick={() => runGeneration(activeTab)}>
                <Sparkles className="h-4 w-4" />
                Generate{" "}
                {activeTab === "metadata_package"
                  ? "Full Metadata Package"
                  : activeTab.replace("_", " ")}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 6 AI Modules */}
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as AiGenerationType)}
      >
        <TabsList className="flex flex-wrap h-auto">
          <TabsTrigger value="metadata_package">
            <Layers className="h-3.5 w-3.5" />
            Metadata Assistant
          </TabsTrigger>
          <TabsTrigger value="titles">
            <Type className="h-3.5 w-3.5" />
            Titles
          </TabsTrigger>
          <TabsTrigger value="description">
            <FileText className="h-3.5 w-3.5" />
            Description
          </TabsTrigger>
          <TabsTrigger value="tags">
            <Tags className="h-3.5 w-3.5" />
            Tags
          </TabsTrigger>
          <TabsTrigger value="hashtags">
            <Hash className="h-3.5 w-3.5" />
            Hashtags
          </TabsTrigger>
          <TabsTrigger value="content_ideas">
            <Lightbulb className="h-3.5 w-3.5" />
            Content Ideas
          </TabsTrigger>
        </TabsList>

        {/* E. Metadata Assistant (Full Package) */}
        <TabsContent value="metadata_package" className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Title Suggestions</CardTitle>
              <CardDescription>Click a suggestion to select it for your draft.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {titleOptions.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Click &ldquo;Generate Full Metadata Package&rdquo; above to preview titles.
                </p>
              ) : (
                titleOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedTitle(opt)}
                    className={`w-full rounded-lg border p-3 text-left text-xs transition-colors ${
                      selectedTitle === opt
                        ? "border-accent bg-accent/10 text-foreground"
                        : "border-border bg-background hover:bg-surface"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium">{opt}</span>
                      <span className="shrink-0 text-[10px] text-muted-foreground">
                        {opt.length}/100
                      </span>
                    </div>
                  </button>
                ))
              )}

              {selectedTitle && (
                <div className="pt-2 space-y-1.5">
                  <label className="text-[11px] font-medium text-muted-foreground">
                    Approved Selected Title (Editable)
                  </label>
                  <Input
                    value={selectedTitle}
                    maxLength={100}
                    onChange={(e) => setSelectedTitle(e.target.value)}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Description, Tags &amp; Hashtags</CardTitle>
                <CardDescription>Edit directly before approving.</CardDescription>
              </div>
              {descriptionOutput && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => copyText("desc", descriptionOutput)}
                >
                  {copiedKey === "desc" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  Copy
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={descriptionOutput}
                onChange={(e) => setDescriptionOutput(e.target.value)}
                placeholder="Generated description will appear here..."
                className="min-h-[150px]"
              />
              {tagsOutput.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground">
                      Tags ({tagsOutput.join(", ").length} chars)
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText("tags", tagsOutput.join(", "))}
                      className="text-xs text-accent hover:underline"
                    >
                      {copiedKey === "tags" ? "Copied" : "Copy tags"}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {tagsOutput.map((t) => (
                      <Badge key={t}>{t}</Badge>
                    ))}
                  </div>
                </div>
              )}
              {hashtagsOutput.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-muted-foreground">
                    Hashtags
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {hashtagsOutput.map((h) => (
                      <Badge key={h} variant="info">
                        {h}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* A. Title Generator */}
        <TabsContent value="titles">
          <Card>
            <CardHeader>
              <CardTitle>Title Generator</CardTitle>
              <CardDescription>
                Generate multiple title suggestions and select or refine your preferred option.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {titleOptions.length === 0 ? (
                <Button onClick={() => runGeneration("titles")}>
                  Generate Title Suggestions
                </Button>
              ) : (
                titleOptions.map((opt) => (
                  <div
                    key={opt}
                    className={`flex items-center justify-between gap-3 rounded-lg border p-3 ${
                      selectedTitle === opt
                        ? "border-accent bg-accent/10"
                        : "border-border bg-background"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedTitle(opt)}
                      className="flex-1 text-left text-sm font-medium"
                    >
                      {opt}
                    </button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyText(opt, opt)}
                    >
                      {copiedKey === opt ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* B. Description Generator */}
        <TabsContent value="description">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Description Generator</CardTitle>
                <CardDescription>
                  Edit keywords, timestamps, and links before saving.
                </CardDescription>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => copyText("descOnly", descriptionOutput)}
                disabled={!descriptionOutput}
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Description
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                value={descriptionOutput}
                onChange={(e) => setDescriptionOutput(e.target.value)}
                placeholder="Click Generate description above..."
                className="min-h-[200px]"
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* C. Tag Generator */}
        <TabsContent value="tags">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Tag Generator</CardTitle>
                <CardDescription>
                  Add, remove, or copy comma-separated YouTube tags.
                </CardDescription>
              </div>
              <Button
                size="sm"
                variant="secondary"
                disabled={tagsOutput.length === 0}
                onClick={() => copyText("tagsOnly", tagsOutput.join(", "))}
              >
                <Copy className="h-3.5 w-3.5" />
                Copy All Tags
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const t = newTagInput.trim();
                      if (t && !tagsOutput.includes(t)) {
                        setTagsOutput((prev) => [...prev, t]);
                        setNewTagInput("");
                      }
                    }
                  }}
                  placeholder="Add custom tag..."
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    const t = newTagInput.trim();
                    if (t && !tagsOutput.includes(t)) {
                      setTagsOutput((prev) => [...prev, t]);
                      setNewTagInput("");
                    }
                  }}
                >
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {tagsOutput.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      setTagsOutput((prev) => prev.filter((item) => item !== tag))
                    }
                    className="rounded-md border border-border bg-surface px-2.5 py-1 text-xs hover:border-red-500/40"
                    title="Click to remove"
                  >
                    {tag} ×
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* D. Hashtag Generator */}
        <TabsContent value="hashtags">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Hashtag Generator</CardTitle>
                <CardDescription>
                  YouTube highlights up to the first 3 hashtags in descriptions.
                </CardDescription>
              </div>
              <Button
                size="sm"
                variant="secondary"
                disabled={hashtagsOutput.length === 0}
                onClick={() => copyText("hashes", hashtagsOutput.join(" "))}
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Hashtags
              </Button>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {hashtagsOutput.length === 0 ? (
                <Button onClick={() => runGeneration("hashtags")}>
                  Generate Hashtags
                </Button>
              ) : (
                hashtagsOutput.map((h) => (
                  <Badge key={h} variant="info" className="text-xs px-3 py-1">
                    {h}
                  </Badge>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* F. Content Ideas */}
        <TabsContent value="content_ideas">
          <Card>
            <CardHeader>
              <CardTitle>Channel Content Ideas</CardTitle>
              <CardDescription>
                Niche-aligned concepts tailored for {selectedChannel?.channelName ?? "your channel"}.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {ideasOutput.length === 0 ? (
                <Button onClick={() => runGeneration("content_ideas")}>
                  Generate Content Ideas
                </Button>
              ) : (
                ideasOutput.map((idea, idx) => (
                  <div
                    key={idea}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background p-3.5"
                  >
                    <p className="text-xs font-medium">
                      <span className="mr-2 text-accent font-mono">0{idx + 1}</span>
                      {idea}
                    </p>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setSourceInput(idea);
                        setActiveTab("metadata_package");
                      }}
                    >
                      Use as Topic
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Recent AI Generations History */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Generation History</CardTitle>
          <CardDescription>
            Saved AI Studio runs from this session.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {aiGenerations.slice(0, 5).map((gen) => (
            <div
              key={gen.id}
              className="flex flex-col gap-1 rounded-lg border border-border bg-background/60 p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Badge>{gen.generationType.replace("_", " ")}</Badge>
                  <Badge variant="muted">{gen.tone}</Badge>
                </div>
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {gen.inputText}
                </p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setSourceInput(gen.inputText)}
              >
                Load Input
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
