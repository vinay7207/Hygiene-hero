import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Camera } from "lucide-react";
import { toast } from "sonner";

interface AvatarUploadProps {
  userId: string;
  username: string;
  currentAvatarUrl?: string;
  onUploadComplete: (url: string) => void;
}

export const AvatarUpload = ({ userId, username, currentAvatarUrl, onUploadComplete }: AvatarUploadProps) => {
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error("File size must be less than 2MB");
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error("Please select an image file");
      return;
    }

    setIsUploading(true);
    try {
      // Delete old avatar if exists
      if (currentAvatarUrl) {
        const oldPath = currentAvatarUrl.split('/').pop();
        if (oldPath) {
          await supabase.storage
            .from('avatars')
            .remove([`${userId}/${oldPath}`]);
        }
      }

      // Upload new avatar
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      // Update profile with new avatar URL
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', userId);

      if (updateError) throw updateError;

      onUploadComplete(publicUrl);
      toast.success("Avatar updated successfully!");
    } catch (error) {
      console.error('Avatar upload error:', error);
      toast.error("Failed to upload avatar");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="relative">
      <Avatar className="w-24 h-24 border-4 border-primary shadow-glow">
        {currentAvatarUrl ? (
          <AvatarImage src={currentAvatarUrl} alt={username} />
        ) : (
          <AvatarFallback className="text-3xl gradient-primary text-white">
            {username.charAt(0).toUpperCase()}
          </AvatarFallback>
        )}
      </Avatar>
      
      <Button
        size="sm"
        variant="secondary"
        className="absolute -bottom-2 -right-2 rounded-full w-10 h-10 p-0 shadow-lg"
        disabled={isUploading}
        onClick={() => document.getElementById('avatar-upload')?.click()}
      >
        <Camera className="w-4 h-4" />
      </Button>
      
      <input
        id="avatar-upload"
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  );
};
