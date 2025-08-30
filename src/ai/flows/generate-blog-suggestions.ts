'use server';

/**
 * @fileOverview A flow for generating blog post suggestions using AI.
 *
 * - generateBlogSuggestions - A function that generates blog post suggestions based on a prompt.
 * - GenerateBlogSuggestionsInput - The input type for the generateBlogSuggestions function.
 * - GenerateBlogSuggestionsOutput - The return type for the generateBlogSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateBlogSuggestionsInputSchema = z.object({
  prompt: z
    .string()
    .describe('A prompt to generate blog post suggestions from, e.g. \"productivity tips\".'),
});
export type GenerateBlogSuggestionsInput = z.infer<typeof GenerateBlogSuggestionsInputSchema>;

const GenerateBlogSuggestionsOutputSchema = z.object({
  suggestions: z
    .string()
    .describe('A list of blog post suggestions based on the prompt.'),
});
export type GenerateBlogSuggestionsOutput = z.infer<typeof GenerateBlogSuggestionsOutputSchema>;

export async function generateBlogSuggestions(
  input: GenerateBlogSuggestionsInput
): Promise<GenerateBlogSuggestionsOutput> {
  return generateBlogSuggestionsFlow(input);
}

const generateBlogSuggestionsPrompt = ai.definePrompt({
  name: 'generateBlogSuggestionsPrompt',
  input: {schema: GenerateBlogSuggestionsInputSchema},
  output: {schema: GenerateBlogSuggestionsOutputSchema},
  prompt: `You are a blog post idea generator.  Given the following prompt, generate a list of blog post suggestions.\n\nPrompt: {{{prompt}}}`,
});

const generateBlogSuggestionsFlow = ai.defineFlow(
  {
    name: 'generateBlogSuggestionsFlow',
    inputSchema: GenerateBlogSuggestionsInputSchema,
    outputSchema: GenerateBlogSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await generateBlogSuggestionsPrompt(input);
    return output!;
  }
);
