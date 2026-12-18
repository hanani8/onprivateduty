import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { SITE_TITLE, SITE_DESCRIPTION } from '../consts';

export async function GET(context) {
	const posts = await getCollection('notes');
	return rss({
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		site: context.site,
		items: posts
			.sort((a, b) => b.data.created - a.data.created)
			.map((post) => ({
				title: post.data.title,
				pubDate: post.data.created,
				link: `/notes/${post.id}/`,
			})),
	});
}
