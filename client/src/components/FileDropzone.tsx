import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, File as FileIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface FileDropzoneProps {
  onFileSelect: (file: File | null) => void;
  selectedFile: File | null;
  className?: string;
}

export function FileDropzone({ onFileSelect, selectedFile, className }: FileDropzoneProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFileSelect(acceptedFiles[0]);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
  });

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFileSelect(null);
  };

  if (selectedFile) {
    return (
      <div className={cn(
        "relative group p-8 rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 transition-all hover:border-primary/50",
        className
      )}>
        <div className="flex flex-col items-center justify-center space-y-4 text-center">
          <div className="relative">
            <div className="p-4 bg-primary/10 rounded-full text-primary ring-1 ring-primary/20 shadow-lg shadow-primary/10">
              <FileIcon className="w-8 h-8" />
            </div>
            <div className="absolute -bottom-1 -right-1">
              <div className="w-3 h-3 bg-green-500 rounded-full ring-2 ring-background animate-pulse" />
            </div>
          </div>
          
          <div className="space-y-1 max-w-[200px]">
            <p className="font-semibold text-foreground truncate" title={selectedFile.name}>
              {selectedFile.name}
            </p>
            <p className="text-xs text-muted-foreground font-mono">
              {(selectedFile.size / 1024).toFixed(2)} KB
            </p>
          </div>

          <Button 
            variant="ghost" 
            size="sm" 
            onClick={clearFile}
            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          >
            <X className="w-4 h-4 mr-2" />
            Remove File
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={cn(
        "cursor-pointer group relative overflow-hidden rounded-xl border-2 border-dashed transition-all duration-300 ease-out",
        isDragActive 
          ? "border-primary bg-primary/10 scale-[0.99]" 
          : "border-border hover:border-primary/50 hover:bg-muted/30",
        className
      )}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center justify-center p-12 text-center space-y-4">
        <div className={cn(
          "p-4 rounded-full transition-all duration-300",
          isDragActive ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
        )}>
          <Upload className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <p className="font-semibold text-foreground">
            {isDragActive ? "Drop file here" : "Click to upload or drag and drop"}
          </p>
          <p className="text-sm text-muted-foreground">
            Any file type supported
          </p>
        </div>
      </div>
      
      {/* Decorative gradients */}
      <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
    </div>
  );
}
