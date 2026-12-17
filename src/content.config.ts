import { glob } from 'astro/loaders';
import { defineCollection, z } from 'astro:content';


const notes = defineCollection({
	// Load Markdown and MDX files in the `src/content/notes/` directory.
	loader: glob({ base: './src/content/notes', pattern: '**/*.{md,mdx}' }),
	// Type-check frontmatter using a schema
	schema: ({ image }) => z.object({
		title: z.string(),
		// No longer used for layout choice (every note loads KaTeX); kept so
		// existing frontmatter still validates.
		uses_katex: z.boolean().optional(),
		publishDate: z.coerce.date().optional(),
		updatedDate: z.coerce.date().optional(),
	}),
});

export const collections = { notes };
