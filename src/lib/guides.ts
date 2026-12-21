import { getCollection } from 'astro:content';
import { path } from './paths';
import type { Category } from '../data/product';

export const recipes = (await getCollection('guides')).sort((a, b) => a.data.order - b.data.order);
export function guideLink(category: Category) {
  const recipe = recipes.find((r) => r.data.category === category);
  return recipe ? path('guides/' + recipe.id + '/') : undefined;
}
