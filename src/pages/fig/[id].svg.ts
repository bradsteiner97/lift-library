import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { motionFigure } from '../../figure/render.ts';
import { FIGURE_CSS } from '../../figure/style.ts';

export async function getStaticPaths() {
  return (await getCollection('lifts')).map((l) => ({ params: { id: l.id }, props: { lift: l.data } }));
}
export const GET: APIRoute = ({ props }) =>
  new Response(motionFigure(props.lift, FIGURE_CSS), { headers: { 'Content-Type': 'image/svg+xml' } });
