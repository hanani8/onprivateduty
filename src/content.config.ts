import { glob } from 'astro/loaders';
import { defineCollection, z } from 'astro:content';


const notes = defineCollection({
	// Load Markdown and MDX files in the `src/content/notes/` directory.
	loader: glob({ base: './src/content/notes', pattern: '**/*.{md,mdx}' }),
	// Type-check frontmatter using a schema
	schema: ({ image }) =>
		z
			.object({
				title: z.string(),
				// When the note was first written. Required: the build fails
				// without it, so a new note can never go out undated.
				created: z.coerce.date(),
				// Last substantive revision. Set by hand (or `npm run
				// note:touch -- <slug>`); typo and styling fixes don't count.
				updated: z.coerce.date().optional(),
				// No longer used for layout choice (every note loads KaTeX);
				// kept so existing frontmatter still validates.
				uses_katex: z.boolean().optional(),
			})
			.refine((d) => !d.updated || d.updated >= d.created, {
				message: "`updated` is earlier than `created`",
				path: ["updated"],
			}),
});

export const collections = { notes };
