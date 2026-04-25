import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "@tanstack/react-router";
import { Camera, Sparkles } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import { useSaveProfile } from "../hooks/useCurrentUser";

export default function ProfileSetupPage() {
  const router = useRouter();
  const { mutateAsync: saveProfile, isPending } = useSaveProfile();

  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarBlob, setAvatarBlob] = useState<ExternalBlob | null>(null);
  const [usernameError, setUsernameError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setAvatarPreview(url);
    const reader = new FileReader();
    reader.onload = () => {
      const bytes = new Uint8Array(reader.result as ArrayBuffer);
      setAvatarBlob(ExternalBlob.fromBytes(bytes));
    };
    reader.readAsArrayBuffer(file);
  }

  function validateUsername(value: string) {
    if (!value.trim()) return "Username is required";
    if (value.length < 3) return "Must be at least 3 characters";
    if (!/^[a-z0-9._]+$/.test(value))
      return "Only lowercase letters, numbers, . and _ allowed";
    return "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validateUsername(username);
    if (err) {
      setUsernameError(err);
      return;
    }
    try {
      await saveProfile({
        username: username.trim(),
        bio: bio.trim(),
        profilePicture: avatarBlob ?? undefined,
      });
      toast.success("Profile created!");
      router.navigate({ to: "/feed" });
    } catch {
      toast.error("Failed to create profile. Please try again.");
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-start justify-center px-4 py-12">
      <div className="w-full max-w-sm space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-primary/10 mb-2">
            <Sparkles className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Create your profile
          </h1>
          <p className="text-muted-foreground text-sm">
            Let people know who you are.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
          data-ocid="profile_setup.page"
        >
          {/* Avatar picker */}
          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              data-ocid="profile_setup.upload_button"
              onClick={() => fileRef.current?.click()}
              className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-dashed border-border hover:border-primary transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Upload profile picture"
            >
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-muted flex items-center justify-center">
                  <Camera className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              )}
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera className="w-6 h-6 text-white" />
              </div>
            </button>
            <span className="text-xs text-muted-foreground">
              Tap to add photo
            </span>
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
          <div className="space-y-2">
            <Label htmlFor="username" className="text-sm font-medium">
              Username
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm select-none">
                @
              </span>
              <Input
                id="username"
                data-ocid="profile_setup.input"
                className="pl-7"
                placeholder="your_handle"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value.toLowerCase());
                  if (usernameError)
                    setUsernameError(validateUsername(e.target.value));
                }}
                onBlur={() => setUsernameError(validateUsername(username))}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                maxLength={30}
              />
            </div>
            {usernameError && (
              <p
                className="text-destructive text-xs"
                data-ocid="profile_setup.field_error"
              >
                {usernameError}
              </p>
            )}
          </div>

          {/* Bio */}
          <div className="space-y-2">
            <Label htmlFor="bio" className="text-sm font-medium">
              Bio{" "}
              <span className="text-muted-foreground font-normal">
                (optional)
              </span>
            </Label>
            <Textarea
              id="bio"
              data-ocid="profile_setup.textarea"
              placeholder="Tell people a little about yourself…"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={150}
              rows={3}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground text-right">
              {bio.length}/150
            </p>
          </div>

          <Button
            type="submit"
            data-ocid="profile_setup.submit_button"
            className="w-full"
            disabled={isPending || !username.trim()}
          >
            {isPending ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Creating profile…
              </span>
            ) : (
              "Get started"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
