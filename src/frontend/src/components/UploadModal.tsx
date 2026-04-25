import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { ImagePlus, Loader2, Video, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import { useCreatePost } from "../hooks/usePosts";
import { MediaType } from "../types";

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
}

const MAX_SIZE_MB = 50;

export function UploadModal({ open, onClose }: UploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [progress, setProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createPost = useCreatePost();

  const reset = () => {
    setFile(null);
    setPreview(null);
    setCaption("");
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
    const url = URL.createObjectURL(picked);
    setPreview(url);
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

      await createPost.mutateAsync({
        mediaBlob: blob,
        caption: caption.trim(),
        mediaType: isVideo ? MediaType.video : MediaType.image,
      });

      toast.success("Post shared!");
      handleClose();
    } catch {
      toast.error("Upload failed. Please try again.");
      setProgress(0);
    }
  };

  const isUploading = createPost.isPending;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent
        className="max-w-md w-full p-0 overflow-hidden rounded-2xl"
        data-ocid="upload.dialog"
      >
        <DialogHeader className="px-5 pt-5 pb-3 border-b border-border">
          <div className="flex items-center justify-between">
            <DialogTitle className="font-display text-lg font-bold">
              New post
            </DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 rounded-full"
              onClick={handleClose}
              data-ocid="upload.close_button"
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
              htmlFor="upload-file-input"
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
              data-ocid="upload.dropzone"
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
                  Photo or video · max {MAX_SIZE_MB} MB
                </span>
              </p>
              <input
                id="upload-file-input"
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                className="sr-only"
                onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
                data-ocid="upload.upload_button"
              />
            </label>
          ) : (
            <div className="relative rounded-xl overflow-hidden bg-muted aspect-square">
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
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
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
            <div className="space-y-1.5" data-ocid="upload.loading_state">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Uploading…</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-1.5" />
            </div>
          )}

          {/* Caption */}
          <div className="space-y-1.5">
            <Label htmlFor="caption" className="text-sm font-semibold">
              Caption
            </Label>
            <Textarea
              id="caption"
              data-ocid="upload.textarea"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write a caption…"
              rows={3}
              maxLength={2200}
              disabled={isUploading}
              className="resize-none text-sm bg-muted/50"
            />
            <p className="text-xs text-muted-foreground text-right">
              {caption.length}/2200
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <Button
              variant="outline"
              className="flex-1"
              onClick={handleClose}
              disabled={isUploading}
              data-ocid="upload.cancel_button"
            >
              Cancel
            </Button>
            <Button
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={handleSubmit}
              disabled={!file || isUploading}
              data-ocid="upload.submit_button"
            >
              {isUploading ? (
                <>
                  <Loader2 size={15} className="mr-1.5 animate-spin" />
                  Sharing…
                </>
              ) : (
                "Share"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
