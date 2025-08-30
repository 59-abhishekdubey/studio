"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Copy } from "lucide-react";
import { generateBlogSuggestions } from "@/ai/flows/generate-blog-suggestions";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  prompt: z.string().min(3, { message: "Prompt must be at least 3 characters." }),
});

export function AiSuggestionTool() {
  const [isLoading, setIsLoading] = useState(false);
  const [suggestion, setSuggestion] = useState("");
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      prompt: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setSuggestion("");
    try {
      const result = await generateBlogSuggestions(values);
      setSuggestion(result.suggestions);
    } catch (error) {
      toast({
        title: "Error Generating Suggestions",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(suggestion);
    toast({ title: "Copied to clipboard!" });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Writing Assistant</CardTitle>
        <CardDescription>Generate post ideas from a simple prompt.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="prompt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Prompt</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., 'productivity tips for developers'" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Generate Ideas
            </Button>
          </form>
        </Form>
        {(isLoading || suggestion) && (
          <div className="mt-6">
            <h4 className="font-semibold mb-2">Suggestions:</h4>
            {isLoading ? (
                <div className="space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4 animate-pulse"></div>
                    <div className="h-4 bg-muted rounded w-1/2 animate-pulse"></div>
                    <div className="h-4 bg-muted rounded w-5/6 animate-pulse"></div>
                </div>
            ) : (
                <div className="relative">
                    <Textarea
                        readOnly
                        value={suggestion}
                        className="min-h-[200px] bg-muted"
                    />
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-2 right-2"
                        onClick={handleCopy}
                    >
                        <Copy className="h-4 w-4" />
                    </Button>
                </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
