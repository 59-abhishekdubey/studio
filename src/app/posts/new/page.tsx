import { PostForm } from "@/components/post-form";
import { AiSuggestionTool } from "@/components/ai-suggestion-tool";

export default function NewPostPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
            <h1 className="text-4xl font-bold mb-8">Create a New Post</h1>
            <PostForm />
        </div>
        <div>
            <h2 className="text-2xl font-bold mb-8 mt-2">Need Inspiration?</h2>
            <AiSuggestionTool />
        </div>
      </div>
    </div>
  );
}
