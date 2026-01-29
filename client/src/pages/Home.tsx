import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Lock, Unlock, Download, RefreshCw, KeyRound, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { FileDropzone } from "@/components/FileDropzone";
import { LogsTable } from "@/components/LogsTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { encryptFile, decryptFile } from "@/lib/crypto";
import { useCreateLog } from "@/hooks/use-logs";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<"encrypt" | "decrypt">("encrypt");
  
  const { toast } = useToast();
  const createLog = useCreateLog();

  const handleProcess = async () => {
    if (!file || !password) return;

    setIsProcessing(true);
    try {
      const startTime = performance.now();
      let resultBlob: Blob;
      let resultFilename: string;

      if (activeTab === "encrypt") {
        resultBlob = await encryptFile(file, password);
        resultFilename = `${file.name}.enc`;
      } else {
        // If decryption, try to remove .enc extension if present
        resultFilename = file.name.endsWith(".enc") 
          ? file.name.slice(0, -4) 
          : `decrypted_${file.name}`;
        resultBlob = await decryptFile(file, password);
      }

      // Download logic
      const url = window.URL.createObjectURL(resultBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = resultFilename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      // Log success
      createLog.mutate({
        fileName: file.name,
        fileSize: file.size,
        operation: activeTab,
      });

      const duration = ((performance.now() - startTime) / 1000).toFixed(2);
      toast({
        title: "Success!",
        description: `${activeTab === 'encrypt' ? 'Encrypted' : 'Decrypted'} file downloaded successfully.`,
        variant: "default",
        className: "bg-green-500/10 border-green-500/20 text-green-400",
      });

      // Reset
      setFile(null);
      setPassword("");
    } catch (error: any) {
      console.error(error);
      toast({
        title: "Error",
        description: error.message || "Operation failed",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="border-b border-white/5 bg-background/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg text-primary ring-1 ring-primary/20">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
                SecureVault
              </h1>
              <p className="text-xs text-muted-foreground font-medium tracking-wide">
                MILITARY-GRADE ENCRYPTION
              </p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground bg-muted/20 px-3 py-1.5 rounded-full border border-white/5">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            System Secure
          </div>
        </div>
      </header>

      <main className="container max-w-5xl mx-auto px-4 py-12 space-y-12">
        {/* Main Processing Card */}
        <div className="grid lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <div className="glass-card rounded-2xl overflow-hidden p-1">
              <Tabs 
                value={activeTab} 
                onValueChange={(v) => {
                  setActiveTab(v as "encrypt" | "decrypt");
                  setFile(null); // Reset file when switching tabs
                }} 
                className="w-full"
              >
                <TabsList className="w-full grid grid-cols-2 p-1 bg-black/40 h-14">
                  <TabsTrigger 
                    value="encrypt" 
                    className="h-12 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-semibold transition-all duration-300"
                  >
                    <Lock className="w-4 h-4 mr-2" /> Encrypt
                  </TabsTrigger>
                  <TabsTrigger 
                    value="decrypt" 
                    className="h-12 data-[state=active]:bg-green-500 data-[state=active]:text-white font-semibold transition-all duration-300"
                  >
                    <Unlock className="w-4 h-4 mr-2" /> Decrypt
                  </TabsTrigger>
                </TabsList>
                
                <div className="p-6 md:p-8 space-y-8 bg-gradient-to-b from-card to-card/95">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-6"
                    >
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-foreground">1</span>
                          Select File
                        </label>
                        <FileDropzone onFileSelect={setFile} selectedFile={file} />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-foreground">2</span>
                          Enter Password
                        </label>
                        <div className="relative group">
                          <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                          <Input
                            type="password"
                            placeholder="Enter a strong encryption password..."
                            className="pl-10 h-12 bg-black/20 border-white/10 focus:border-primary/50 text-lg"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground ml-1">
                          We recommend at least 12 characters. Your password is never sent to our servers.
                        </p>
                      </div>

                      <div className="pt-4">
                        <Button
                          className={`w-full h-14 text-lg font-bold shadow-lg transition-all duration-300 ${
                            activeTab === 'encrypt' 
                              ? 'bg-primary hover:bg-primary/90 shadow-primary/25 hover:shadow-primary/40' 
                              : 'bg-green-500 hover:bg-green-600 shadow-green-500/25 hover:shadow-green-500/40'
                          }`}
                          size="lg"
                          disabled={!file || !password || isProcessing}
                          onClick={handleProcess}
                        >
                          {isProcessing ? (
                            <span className="flex items-center gap-2">
                              <RefreshCw className="w-5 h-5 animate-spin" />
                              Processing...
                            </span>
                          ) : (
                            <span className="flex items-center gap-2">
                              {activeTab === 'encrypt' ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
                              {activeTab === 'encrypt' ? 'Encrypt File' : 'Decrypt File'}
                            </span>
                          )}
                        </Button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </Tabs>
            </div>

            <Alert className="bg-blue-500/10 border-blue-500/20 text-blue-200">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Client-Side Only</AlertTitle>
              <AlertDescription className="text-blue-200/70 text-xs mt-1">
                All encryption happens directly in your browser. Your files and passwords never leave your device.
              </AlertDescription>
            </Alert>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card rounded-2xl p-6 md:p-8 h-full flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold flex items-center gap-2">
                  <span className="w-1 h-5 bg-primary rounded-full" />
                  Recent Activity
                </h3>
              </div>
              <LogsTable />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
