import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MessageCircle, Send, X, Mic } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ScrollArea } from "@/components/ui/scroll-area";
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import { toast } from "sonner";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! I'm your hygiene assistant. Ask me anything about hygiene habits! 🧼 You can also use your voice to tell me about completed tasks to earn XP."
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition
  } = useSpeechRecognition();

  useEffect(() => {
    setInput(transcript);
  }, [transcript]);

  const handleVoiceCommand = async (command: string) => {
    const lowerCaseCommand = command.toLowerCase();
    const xpMatch = lowerCaseCommand.match(/add (\d+) xp/);
  
    if (xpMatch && xpMatch[1]) {
      const xpToAdd = parseInt(xpMatch[1], 10);
      setIsLoading(true);
      setMessages(prev => [...prev, { role: "user", content: `(Voice) ${command}` }]);
      
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("User not logged in.");

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('total_xp')
          .eq('id', user.id)
          .single();

        if (profileError) throw profileError;

        const newXP = (profile?.total_xp || 0) + xpToAdd;

        const { error: updateError } = await supabase
          .from('profiles')
          .update({ total_xp: newXP })
          .eq('id', user.id);

        if (updateError) throw updateError;

        const successMessage = `Successfully added ${xpToAdd} XP!`;
        setMessages(prev => [...prev, { role: "assistant", content: successMessage }]);
        toast.success(successMessage);

      } catch (error) {
        console.error("Error processing voice command:", error);
        const errorMessage = "Sorry, I couldn't process that command.";
        setMessages(prev => [...prev, { role: "assistant", content: errorMessage }]);
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
        resetTranscript();
      }
    } else {
      // Fallback to regular chat if no specific command is detected
      sendMessage(command);
    }
  };

  const sendMessage = async (messageToSend = input) => {
    if (!messageToSend.trim() || isLoading) return;

    const userMessage = messageToSend;
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("chat", {
        body: { message: userMessage }
      });

      if (error) throw error;

      setMessages(prev => [
        ...prev,
        { role: "assistant", content: data.response }
      ]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I'm having trouble responding right now. Please try again!"
        }
      ]);
    } finally {
      setIsLoading(false);
      resetTranscript();
    }
  };

  const handleListen = () => {
    if (listening) {
      SpeechRecognition.stopListening();
      handleVoiceCommand(transcript);
    } else {
      resetTranscript();
      SpeechRecognition.startListening({ continuous: true });
    }
  };

  if (!browserSupportsSpeechRecognition) {
    // You can render a fallback or nothing if the browser doesn't support speech recognition.
    return null;
  }

  return (
    <>
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          size="lg"
          className="fixed bottom-4 right-4 md:bottom-6 md:right-6 rounded-full w-12 h-12 md:w-16 md:h-16 shadow-glow gradient-primary"
        >
          <MessageCircle className="w-5 h-5 md:w-6 md:h-6" />
        </Button>
      )}

      {isOpen && (
        <Card className="fixed bottom-4 right-4 md:bottom-6 md:right-6 w-[calc(100vw-2rem)] max-w-sm md:w-96 h-[400px] md:h-[500px] flex flex-col shadow-glow glass-card">
          <div className="flex items-center justify-between p-3 md:p-4 border-b gradient-primary text-white">
            <h3 className="font-semibold text-sm md:text-base">Hygiene Assistant</h3>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-white/20 w-8 h-8 md:w-10 md:h-10"
            >
              <X className="w-4 h-4 md:w-5 md:h-5" />
            </Button>
          </div>

          <ScrollArea className="flex-1 p-3 md:p-4">
            <div className="space-y-3 md:space-y-4">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] md:max-w-[80%] p-2 md:p-3 rounded-lg text-sm md:text-base ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-muted p-2 md:p-3 rounded-lg">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 md:w-2 md:h-2 bg-muted-foreground rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 md:w-2 md:h-2 bg-muted-foreground rounded-full animate-bounce delay-100" />
                      <span className="w-1.5 h-1.5 md:w-2 md:h-2 bg-muted-foreground rounded-full animate-bounce delay-200" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="p-3 md:p-4 border-t">
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder={listening ? "Listening..." : "Ask about hygiene..."}
                disabled={isLoading || listening}
                className="text-sm md:text-base"
              />
              <Button onClick={() => sendMessage()} disabled={isLoading || listening} size="icon" className="w-8 h-8 md:w-10 md:h-10">
                <Send className="w-3 h-3 md:w-4 md:h-4" />
              </Button>
              <Button onClick={handleListen} size="icon" variant={listening ? "destructive" : "outline"} className="w-8 h-8 md:w-10 md:h-10">
                <Mic className="w-3 h-3 md:w-4 md:h-4" />
              </Button>
            </div>
          </div>
        </Card>
      )}
    </>
  );
};
