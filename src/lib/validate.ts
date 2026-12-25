import { z } from 'zod';
import { experienceLabels } from '@/data/portfolio';

const text = (n=180) => z.string().trim().min(1).max(n);
const id = text(70).regex(/^[a-zA-Z0-9-]+$/);
const image = z.string().regex(/^\/(?:images|projects|certificates|media)\/(?:[a-zA-Z0-9_-]+\/)?[a-zA-Z0-9_-]+\.(?:png|jpe?g|webp)$/);
const item = z.object({
  image, title:text(),caption:z.string().max(1000),
  original:z.union([image,z.string().regex(/^\/(?:certificates|media)\/[a-zA-Z0-9_-]+\.pdf$/)]).optional(),
});
export const contentSchema=z.object({
  about:z.object({image,intro:text(420),bio:text(3000),en:z.object({intro:text(420),bio:text(3000)}).partial().optional()}),
  projects:z.array(z.object({
    id,title:text(),field:text(),year:text(60),description:text(2000),
    tags:z.array(text(70)).max(20),gallery:z.array(item).max(25),
    en:z.object({title:text(),field:text(),description:text(2000)}).partial().optional(),
    link:z.union([z.literal(""),z.url({protocol:/^https?$/}).max(800)]).optional()
  })).max(200),
  experiences:z.array(z.object({
    id,title:text(),type:z.enum(Object.keys(experienceLabels) as [keyof typeof experienceLabels]),
    role:text(),organization:z.string().max(220),period:text(100),description:text(2000),
    en:z.object({title:text(),role:text(),organization:text(220),period:text(100),description:text(2000)}).partial().optional()
  })).max(250),
  certificates:z.array(item.extend({id,date:text(100),issuer:text(),en:z.object({title:text(),issuer:text(),date:text(100)}).partial().optional()})).max(250)
}).refine(data=>[data.projects,data.certificates,data.experiences].every(list=>new Set(list.map(i=>i.id)).size===list.length));
export const mailAddress = z.email().max(254);
export const messageSchema = z.object({
  name:text(100).regex(/^[^\r\n]+$/),email:mailAddress,
  message:text(4000),website:z.literal("").optional()
});
