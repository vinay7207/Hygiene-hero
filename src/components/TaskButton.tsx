import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { Camera, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface TaskButtonProps {
  icon: string;
  label: string;
  points: number;
  onComplete: (photoUrl?: string, score?: number) => Promise<void>;
}

export const TaskButton = ({ icon, label, points, onComplete }: TaskButtonProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    setShowDialog(true);
  };

  const optimizeImage = (file: File): Promise<{ optimizedFile: File; preview: string }> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          // Target width around 1024px while maintaining aspect ratio
          const maxWidth = 1024;
          let width = img.width;
          let height = img.height;
          
          if (width > maxWidth) {
            height = (maxWidth * height) / width;
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);

          // Convert to JPEG with 0.8 quality
          const optimizedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
          
          // Convert base64 to File
          const optimizedBlob = dataURLtoBlob(optimizedDataUrl);
          const optimizedFile = new File([optimizedBlob], file.name, {
            type: 'image/jpeg',
          });

          resolve({
            optimizedFile,
            preview: optimizedDataUrl
          });
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  };

  const dataURLtoBlob = (dataURL: string): Blob => {
    const arr = dataURL.split(',');
    const mime = arr[0].match(/:(.*?);/)?.[1] ?? 'image/jpeg';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const { optimizedFile, preview } = await optimizeImage(file);
        setSelectedFile(optimizedFile);
        setPreview(preview);
      } catch (error) {
        console.error('Error optimizing image:', error);
        toast.error('Error processing image. Please try again.');
      }
    }
  };

  const handleVerifyAndComplete = async () => {
    if (!selectedFile || !preview) {
      toast.error("Please select a photo first");
      return;
    }

    setIsLoading(true);
    try {
      // Convert to base64 for AI verification
      const base64 = preview.split(',')[1];

      // Call verification edge function
      toast.info("Verifying your photo...");
      
      const { data: verifyData, error: verifyError } = await supabase.functions.invoke('verify-photo', {
        body: { imageBase64: preview, taskName: label }
      });

      if (verifyError) throw verifyError;

      const { score, feedback, verified } = verifyData;

      if (!verified) {
        toast.error(`Score: ${score}/100. ${feedback || 'Try cleaning a bit more!'}`);
        setIsLoading(false);
        return;
      }

      // Upload photo to storage
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const fileName = `${user.id}/${Date.now()}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from('task-photos')
        .upload(fileName, selectedFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('task-photos')
        .getPublicUrl(fileName);

      // Complete task with photo URL and score
      await onComplete(publicUrl, score);
      
      // Trigger confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      toast.success(`+${points} XP! ${label} completed! Score: ${score}/100 🎉`);
      setShowDialog(false);
      setPreview(null);
      setSelectedFile(null);
    } catch (error) {
      console.error('Task completion error:', error);
      toast.error("Failed to complete task");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Button
        onClick={handleClick}
        disabled={isLoading}
        size="lg"
        className="glass-card h-24 md:h-32 w-full flex flex-col gap-2 md:gap-3 hover:scale-105 transition-smooth shadow-card hover:shadow-glow group"
      >
        <span className="text-3xl md:text-5xl group-hover:scale-110 transition-smooth">{icon}</span>
        <div className="flex flex-col gap-1">
          <span className="font-semibold text-sm md:text-base">{label}</span>
          <span className="text-xs text-muted-foreground">+{points} XP</span>
        </div>
      </Button>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="glass-card">
          <DialogHeader>
            <DialogTitle>Photo Verification Required</DialogTitle>
            <DialogDescription>
              Upload a photo to verify task completion. Our AI will check if the area is clean.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {preview ? (
              <div className="relative">
                <img src={preview} alt="Preview" className="w-full rounded-lg" />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setPreview(null);
                    setSelectedFile(null);
                  }}
                  className="absolute top-2 right-2"
                >
                  Change
                </Button>
              </div>
            ) : (
              <div className="border-2 border-dashed rounded-lg p-8 text-center">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="mb-4"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Take Photo
                </Button>
                <p className="text-sm text-muted-foreground">or</p>
                <Button
                  variant="outline"
                  onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    input.onchange = (e) => {
                      if (e.target instanceof HTMLInputElement && e.target.files) {
                        const fakeEvent = { target: e.target } as React.ChangeEvent<HTMLInputElement>;
                        handleFileSelect(fakeEvent);
                      }
                    };
                    input.click();
                  }}
                  className="mt-4"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Image
                </Button>
              </div>
            )}

            {preview && (
              <Button
                onClick={handleVerifyAndComplete}
                disabled={isLoading}
                className="w-full"
              >
                {isLoading ? "Verifying..." : "Verify & Complete Task"}
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
