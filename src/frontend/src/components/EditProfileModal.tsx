import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Camera } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import { useSaveProfile } from "../hooks/useCurrentUser";
import type { UserProfile } from "../types";

interface EditProfileModalProps {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
}

export function EditProfileModal({
  open,
  onClose,
  profile,
}: EditProfileModalProps) {
  const { mutateAsync: saveProfile, isPending } = useSaveProfile();

  const [username, setUsername] = useState(profile.username);
  const [bio, setBio] = useState(profile.bio);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    profile.profilePicture ? profile.profilePicture.getDirectURL() : null,
  );
  const [avatarBlob, setAvatarBlob] = useState<ExternalBlob | null>(null);
  const [usernameError, setUsernameError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarPreview(URL.createObjectURL(file));
    const reader = new FileReader();
    reader.onload = () => {
      const bytes = new Uint8Array(reader.result as ArrayBuffer);
      setAvatarBlob(ExternalBlob.fromBytes(bytes));
    };
    reader.readAsArrayBuffer(file);
  }

  function validate(value: string) {
    if (!value.trim()) return "Username is required";
    if (value.length < 3) return "At least 3 characters";
    if (!/^[a-z0-9._]+$/.test(value))
      return "Only lowercase letters, numbers, . and _";
    return "";
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const err = validate(username);
    if (err) {
      setUsernameError(err);
      return;
    }
    try {
      await saveProfile({
        username: username.trim(),
        bio: bio.trim(),
        profilePicture: avatarBlob ?? profile.profilePicture ?? undefined,
      });
      toast.success("Profile updated!");
      onClose();
    } catch {
      toast.error("Failed to save changes.");
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
      data-ocid="edit_profile.dialog"
    >
      <DialogContent className="sm:max-w-md" data-ocid="edit_profile.dialog">
        <DialogHeader>
          <DialogTitle className="font-display">Edit profile</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSave} className="space-y-5 pt-2">
          {/* Avatar */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              data-ocid="edit_profile.upload_button"
              onClick={() => fileRef.current?.click()}
              className="relative w-16 h-16 rounded-full overflow-hidden border border-border hover:border-primary transition-colors group shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Change profile picture"
            >
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center">
                  <Camera className="w-5 h-5 text-muted-foreground" />
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera className="w-4 h-4 text-white" />
              </div>
            </button>
            <div>
              <p className="text-sm font-medium text-foreground">
                {profile.username}
              </p>
              <button
                type="button"
                data-ocid="edit_profile.upload_button"
                onClick={() => fileRef.current?.click()}
                className="text-sm text-primary hover:text-primary/80 transition-colors"
              >
                Change profile photo
              </button>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleAvatarChange}
              tabIndex={-1}
            />
          </div>

          {/* Username */}
          <div className="space-y-1.5">
            <Label htmlFor="edit-username">Username</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm select-none">
                @
              </span>
              <Input
                id="edit-username"
                data-ocid="edit_profile.input"
                className="pl-7"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value.toLowerCase());
                  if (usernameError) setUsernameError(validate(e.target.value));
                }}
                onBlur={() => setUsernameError(validate(username))}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                maxLength={30}
              />
            </div>
            {usernameError && (
              <p
                className="text-destructive text-xs"
                data-ocid="edit_profile.field_error"
              >
                {usernameError}
              </p>
            )}
          </div>

          {/* Bio */}
          <div className="space-y-1.5">
            <Label htmlFor="edit-bio">Bio</Label>
            <Textarea
              id="edit-bio"
              data-ocid="edit_profile.textarea"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell people about yourself…"
              maxLength={150}
              rows={3}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground text-right">
              {bio.length}/150
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              data-ocid="edit_profile.cancel_button"
              className="flex-1"
              onClick={onClose}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              data-ocid="edit_profile.save_button"
              className="flex-1"
              disabled={isPending || !username.trim()}
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Saving…
                </span>
              ) : (
                "Save"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
