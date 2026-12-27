import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { liftSchema } from './data/schema.ts';

export const collections = {
  lifts: defineCollection({ loader: glob({ base: './src/data/lifts', pattern: '*.json' }), schema: liftSchema }),
};
