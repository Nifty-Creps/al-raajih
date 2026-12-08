import { Feather } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { useVideoPlayer, VideoView } from "expo-video";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ActivityIndicator, Alert, Linking, Platform, Pressable, StyleSheet, View } from "react-native";
import {
  getGetCourseResourceFileUrl,
  getListCourseResourcesQueryKey,
  useCreateCourseResource,
  useDeleteCourseResource,
  useListCourseResources,
  useRequestCourseResourceUploadUrl,
  type CourseId,
  type CourseResource,
} from "@workspace/api-client-react";
import { useColors } from "@/components/theme";
import { Button, EmptyState, ErrorState, Field, IconButton, Loading, Notice, Segmented, Sheet, Txt, tap } from "@/components/ui";
import { apiUrl, authHeaders, errorMessage } from "@/lib/api";
import { formatBytes, relativeTime } from "@/lib/format";
import { radius, space } from "@/theme";

function iconFor(resource: CourseResource): React.ComponentProps<typeof Feather>["name"] {
  if (resource.kind === "recording") return "film";
  if (resource.contentType.includes("pdf")) return "file-text";
  if (resource.contentType.startsWith("image/")) return "image";
  return "file";
}

async function openResource(resource: CourseResource) {
  const url = apiUrl(getGetCourseResourceFileUrl(resource.id));
  if (Platform.OS === "web") {
    await Linking.openURL(url);
    return;
  }
  const safeName = resource.fileName.replace(/[^\w.\- ]+/g, "_") || `resource-${resource.id}`;
  const file = await File.downloadFileAsync(url, new File(Paths.cache, safeName), { headers: authHeaders(), idempotent: true });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, { mimeType: resource.contentType, dialogTitle: resource.title });
  } else {
    await Linking.openURL(file.uri);
  }
}

function RecordingPlayer({ resource, onClose }: { resource: CourseResource; onClose: () => void }) {
  const player = useVideoPlayer(
    { uri: apiUrl(getGetCourseResourceFileUrl(resource.id)), headers: authHeaders() },
    (p) => p.play(),
  );
  return (
    <Sheet visible onClose={onClose} title={resource.title} kicker="Class recording">
      <View style={{ aspectRatio: 16 / 9, borderRadius: radius.lg, overflow: "hidden", backgroundColor: "#000" }}>
        <VideoView player={player} style={{ flex: 1 }} nativeControls allowsPictureInPicture />
      </View>
      {resource.description ? <Txt muted>{resource.description}</Txt> : null}
    </Sheet>
  );
}

function UploadSheet({ courseId, onClose }: { courseId: CourseId; onClose: () => void }) {
  const queryClient = useQueryClient();
  const requestUrl = useRequestCourseResourceUploadUrl();
  const create = useCreateCourseResource();
  const [kind, setKind] = useState<"resource" | "recording">("resource");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [asset, setAsset] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const pick = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: kind === "recording" ? ["video/mp4", "video/webm"] : ["application/pdf", "application/*", "image/png", "image/jpeg", "image/webp", "text/*"],
      copyToCacheDirectory: true,
    });
    if (!result.canceled && result.assets[0]) {
      setAsset(result.assets[0]);
      if (!title) setTitle(result.assets[0].name.replace(/\.[^.]+$/, ""));
    }
  };

  const upload = async () => {
    setError("");
    if (!asset) return setError("Choose a file to upload.");
    if (!title.trim()) return setError("Give this resource a title.");
    setBusy(true);
    try {
      const size = asset.size ?? 0;
      const slot = await requestUrl.mutateAsync({ data: { courseId, kind, fileName: asset.name, size } });
      const body = await (await fetch(asset.uri)).blob();
      const put = await fetch(slot.uploadURL, { method: "PUT", headers: { "Content-Type": slot.contentType }, body });
      if (!put.ok) throw new Error("The upload didn’t finish. Please try again.");
      await create.mutateAsync({
        data: { courseId, kind, title: title.trim(), description: description.trim(), fileName: slot.fileName, size: slot.size, objectPath: slot.objectPath },
      });
      await queryClient.invalidateQueries({ queryKey: getListCourseResourcesQueryKey({ courseId }) });
      onClose();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet visible onClose={onClose} kicker="Course library" title="Share a resource" footer={<Button label="Upload" icon="upload" loading={busy} onPress={() => void upload()} />}>
      <Segmented scroll={false} value={kind} onChange={(v) => { setKind(v); setAsset(null); }} options={[{ value: "resource", label: "Document" }, { value: "recording", label: "Recording" }]} />
      <Txt variant="small" muted>{kind === "recording" ? "MP4 or WebM video of a class." : "PDF, Office document, spreadsheet, PNG, JPG or WebP."}</Txt>
      <Button label={asset ? asset.name : "Choose a file"} icon={asset ? "check" : "paperclip"} kind="secondary" onPress={() => void pick()} />
      {asset?.size ? <Txt variant="small" faint>{formatBytes(asset.size)}</Txt> : null}
      <Field label="Title" value={title} onChangeText={setTitle} maxLength={160} />
      <Field label="Description" value={description} onChangeText={setDescription} multiline placeholder="Optional notes for learners" />
      {error ? <Notice tone="danger">{error}</Notice> : null}
    </Sheet>
  );
}

export function ResourceLibrary({ courseId, mode }: { courseId: CourseId; mode: "student" | "teacher" }) {
  const c = useColors();
  const queryClient = useQueryClient();
  const params = { courseId };
  const query = useListCourseResources(params, { query: { queryKey: getListCourseResourcesQueryKey(params) } });
  const remove = useDeleteCourseResource();
  const [filter, setFilter] = useState<"all" | "resource" | "recording">("all");
  const [playing, setPlaying] = useState<CourseResource | null>(null);
  const [uploading, setUploading] = useState(false);
  const [opening, setOpening] = useState<number | null>(null);
  const [error, setError] = useState("");
  const items = (query.data ?? []).filter((item) => filter === "all" || item.kind === filter);

  const open = async (resource: CourseResource) => {
    if (resource.kind === "recording" && Platform.OS !== "web") {
      setPlaying(resource);
      return;
    }
    setOpening(resource.id);
    setError("");
    try {
      await openResource(resource);
    } catch (e) {
      setError(errorMessage(e, "This file couldn’t be opened."));
    } finally {
      setOpening(null);
    }
  };

  const confirmDelete = (resource: CourseResource) => {
    const run = async () => {
      try {
        await remove.mutateAsync({ id: resource.id });
        await queryClient.invalidateQueries({ queryKey: getListCourseResourcesQueryKey(params) });
      } catch (e) {
        setError(errorMessage(e));
      }
    };
    if (Platform.OS === "web") return void run();
    Alert.alert("Remove resource?", `“${resource.title}” will no longer be available to learners.`, [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => void run() },
    ]);
  };

  return (
    <View style={{ gap: space.lg }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Segmented value={filter} onChange={setFilter} scroll={false} options={[{ value: "all", label: "All" }, { value: "resource", label: "Documents" }, { value: "recording", label: "Recordings" }]} />
      </View>
      {mode === "teacher" ? <Button label="Upload a resource" icon="upload" kind="secondary" onPress={() => setUploading(true)} /> : null}
      {error ? <Notice tone="danger">{error}</Notice> : null}
      {query.isLoading ? (
        <Loading label="Opening the course library…" />
      ) : query.error ? (
        <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />
      ) : !items.length ? (
        <EmptyState icon="folder" title="Nothing here yet" copy={mode === "teacher" ? "Upload handouts, slides or class recordings for your learners." : "Your teacher’s handouts and class recordings will appear here."} />
      ) : (
        <View style={{ borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: c.line, overflow: "hidden" }}>
          {items.map((resource, index) => (
            <Pressable
              key={resource.id}
              accessibilityRole="button"
              accessibilityLabel={`Open ${resource.title}`}
              onPress={() => {
                tap();
                void open(resource);
              }}
              style={({ pressed }) => [{ flexDirection: "row", gap: space.md, alignItems: "center", padding: space.lg, backgroundColor: pressed ? c.raised : c.surface, borderTopWidth: index ? StyleSheet.hairlineWidth : 0, borderTopColor: c.line }]}
            >
              <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: c.sunken, alignItems: "center", justifyContent: "center" }}>
                <Feather name={iconFor(resource)} size={18} color={c.accent} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt variant="bodyStrong" numberOfLines={1}>{resource.title}</Txt>
                <Txt variant="small" faint numberOfLines={1}>
                  {resource.kind === "recording" ? "Recording" : "Document"} · {formatBytes(resource.size)} · {relativeTime(resource.createdAt)}
                </Txt>
              </View>
              {opening === resource.id ? <ActivityIndicator color={c.muted} /> : mode === "teacher" ? <IconButton name="trash-2" label={`Remove ${resource.title}`} onPress={() => confirmDelete(resource)} /> : <Feather name={resource.kind === "recording" ? "play-circle" : "download"} size={18} color={c.muted} />}
            </Pressable>
          ))}
        </View>
      )}
      {playing ? <RecordingPlayer resource={playing} onClose={() => setPlaying(null)} /> : null}
      {uploading ? <UploadSheet courseId={courseId} onClose={() => setUploading(false)} /> : null}
    </View>
  );
}
