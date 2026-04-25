import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ImagePlus, Loader2, Video, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob, Variant_video_image } from "../backend";
import { useCreateStory } from "../hooks/useStories";

interface StoryUploadModalProps {
  open: boolean;
  onClose: () => void;
}

const MAX_SIZE_MB = 50;

export function StoryUploadModal({ open, onClose }: StoryUploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [textOverlay, setTextOverlay] = useState("");
  const [progress, setProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createStory = useCreateStory();

  const reset = () => {
    setFile(null);
    setPreview(null);
    setTextOverlay("");
    setProgress(0);
    setDragOver(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const pickFile = (picked: File | null) => {
    if (!picked) return;
    if (picked.size > MAX_SIZE_MB * 1024 * 1024) {
      toast.error(`File too large. Maximum size is ${MAX_SIZE_MB} MB.`);
      return;
    }
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) pickFile(dropped);
  };

  const isVideo = file?.type.startsWith("video/") ?? false;

  const handleSubmit = async () => {
    if (!file) return;
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      let blob = ExternalBlob.fromBytes(bytes);
      blob = blob.withUploadProgress((pct) => setProgress(pct));

      await createStory.mutateAsync({
        mediaUrl: blob,
        mediaType: isVideo
          ? Variant_video_image.video
          : Variant_video_image.image,
        textOverlay: textOverlay.trim() || undefined,
      });

      toast.success("Story shared!");
      handleClose();
    } catch {
      toast.error("Upload failed. Please try again.");
      setProgress(0);
    }
  };

  const isUploading = createStory.isPending;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent
        className="max-w-md w-full p-0 overflow-hidden rounded-2xl"
        data-ocid="story_upload.dialog"
      >
        <DialogHeader className="px-5 pt-5 pb-3 border-b border-border">
          <div className="flex items-center justify-between">
            <DialogTitle className="font-display text-lg font-bold">
              New story
            </DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 rounded-full"
              onClick={handleClose}
              data-ocid="story_upload.close_button"
              aria-label="Close"
              disabled={isUploading}
            >
              <X size={16} />
            </Button>
          </div>
        </DialogHeader>

        <div className="px-5 py-4 space-y-4">
          {/* Media picker / preview */}
          {!file ? (
            <label
              htmlFor="story-file-input"
              className={`relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed h-52 cursor-pointer transition-smooth ${
                dragOver
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50 hover:bg-muted/30"
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              data-ocid="story_upload.dropzone"
            >
              <div className="flex gap-3 text-muted-foreground">
                <ImagePlus size={28} />
                <Video size={28} />
              </div>
              <p className="text-sm text-muted-foreground text-center px-4">
                <span className="font-semibold text-primary">
                  Click to upload
                </span>{" "}
                or drag & drop
                <br />
                <span className="text-xs">
                  Photo or video · max {MAX_SIZE_MB} MB · disappears in 24h
                </span>
              </p>
              <input
                id="story-file-input"
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                className="sr-only"
                onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
                data-ocid="story_upload.upload_button"
              />
            </label>
          ) : (
            <div className="relative rounded-xl overflow-hidden bg-muted aspect-[9/16] max-h-72">
              {isVideo ? (
                <video
                  src={preview ?? ""}
                  className="w-full h-full object-cover"
                  controls
                  playsInline
                >
                  <track kind="captions" />
                </video>
              ) : (
                <img
                  src={preview ?? ""}
                  alt="Story preview"
                  className="w-full h-full object-cover"
                />
              )}
              {/* Text overlay preview */}
              {textOverlay && (
                <div className="absolute bottom-4 left-2 right-2 text-center pointer-events-none">
                  <span className="text-white text-sm font-display font-semibold bg-black/50 rounded-lg px-3 py-1">
                    {textOverlay}
                  </span>
                </div>
              )}
              {!isUploading && (
                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    setPreview(null);
                    setProgress(0);
                  }}
                  className="absolute top-2 right-2 bg-foreground/70 text-background rounded-full p-1 hover:bg-foreground/90 transition-smooth"
                  aria-label="Remove media"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          )}

          {/* Upload progress */}
          {isUploading && progress > 0 && (
            <div className="space-y-1.5" data-ocid="story_upload.loading_state">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Uploading…</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-1.5" />
            </div>
          )}

          {/* Text overlay input */}
          <div className="space-y-1.5">
            <Label htmlFor="story-text" className="text-sm font-semibold">
              Text overlay{" "}
              <span className="text-muted-foreground font-normal">
                (optional)
              </span>
            </Label>
            <Input
              id="story-text"
              data-ocid="story_upload.input"
              value={textOverlay}
              onChange={(e) => setTextOverlay(e.target.value)}
              placeholder="Add text to your story…"
              maxLength={120}
              disabled={isUploading}
              className="bg-muted/50"
            />
            <p className="text-xs text-muted-foreground text-right">
              {textOverlay.length}/120
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <Button
              variant="outline"
              className="flex-1"
              onClick={handleClose}
              disabled={isUploading}
              data-ocid="story_upload.cancel_button"
            >
              Cancel
            </Button>
            <Button
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={handleSubmit}
              disabled={!file || isUploading}
              data-ocid="story_upload.submit_button"
            >
              {isUploading ? (
                <>
                  <Loader2 size={15} className="mr-1.5 animate-spin" />
                  Sharing…
                </>
              ) : (
                "Share Story"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
