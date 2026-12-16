import { supabase } from './supabaseClient';
import { deleteFile, uploadFile } from './storageUtils';
import { buildProjects, isManaged, sortRows, toManagedRow } from './projectModel';
import { refreshProjects } from './projects';
import { getSlug } from './slug';

/* Reading and writing for the admin panel. Everything here throws on failure. */

export const SETUP_SQL = `alter table public.projects add column if not exists details jsonb;
notify pgrst, 'reload schema';`;

const run = async (query) => {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
};

// Row-level security refuses quietly: no error, and no rows back
const mustChange = (rows, count = 1) => {
  if (rows.length !== count) throw new Error('The database did not accept the change. Sign out, then sign in again.');
};

/* ---------- Unsaved changes ---------- */

let unsaved = false;
export const setUnsaved = (value) => {
  unsaved = value;
};
/** True when it is fine to leave the current page. */
export const mayLeave = () => !unsaved || window.confirm('Leave without saving? Your changes will be lost.');

/* ---------- Projects ---------- */

/** @returns {Promise<{ stage: 'column' | 'import' | 'ready', rows: object[] }>} */
export const loadRows = async () => {
  const probe = await supabase.from('projects').select('details').limit(1);
  if (probe.error) {
    if (probe.error.code === '42703') return { stage: 'column', rows: [] }; // the column isn't there yet
    throw new Error(probe.error.message);
  }
  const rows = await run(supabase.from('projects').select('*').order('display_order', { ascending: true }));
  if (!isManaged(rows)) return { stage: 'import', rows };
  return { stage: 'ready', rows: sortRows(rows.filter((row) => row.details)) };
};

const FIELDS = [
  'id',
  'title',
  'subtitle',
  'description',
  'image_url',
  'link',
  'category',
  'technologies',
  'is_featured',
  'display_order',
  'details',
];

// One request, so either every row is saved or none is
const writeRows = async (rows) => {
  const updated_at = new Date().toISOString();
  const payload = rows.map((row) => ({ ...Object.fromEntries(FIELDS.map((f) => [f, row[f] ?? null])), updated_at }));
  mustChange(await run(supabase.from('projects').upsert(payload).select('id')), rows.length);
  refreshProjects();
};

/** Copies every project the site shows today into the database, in the same order. */
export const importProjects = async (rows) => {
  const idOf = new Map(rows.map((row) => [getSlug(row.title), row.id]));
  const { projects, showcase } = buildProjects(rows);
  await writeRows(
    projects.map((project, i) =>
      toManagedRow(project, {
        id: idOf.get(project.slug) ?? crypto.randomUUID(),
        featured: showcase.includes(project),
        order: i + 1,
      })
    )
  );
};

/** Saves a new order. `rows` is the full list; only rows that moved are written. */
export const saveOrder = async (rows, before) => {
  const old = new Map(before.map((row) => [row.id, row]));
  const moved = rows
    .map((row, i) => ({ ...row, display_order: i + 1 }))
    .filter((row) => {
      const was = old.get(row.id);
      return row.display_order !== was.display_order || row.is_featured !== was.is_featured;
    });
  if (moved.length) await writeRows(moved);
};

export const saveProject = (row) => writeRows([row]);

/** Only deletes files this panel uploaded; screenshots in /shots belong to the site itself. */
export const removeImage = async (url) => {
  const path = url?.split('/storage/v1/object/public/media/')[1];
  if (path) await deleteFile(decodeURIComponent(path));
};

export const deleteProject = async (row) => {
  mustChange(await run(supabase.from('projects').delete().eq('id', row.id).select('id')));
  refreshProjects();
  await removeImage(row.image_url);
};

const MAX_WIDTH = 2000;

const toWebp = async (file) => {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('that picture could not be read.');
  });
  const scale = Math.min(1, MAX_WIDTH / bitmap.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.86));
};

/** Shrinks a screenshot and uploads it. @returns {Promise<string>} its address */
export const uploadScreenshot = async (file, slug) => {
  const blob = await toWebp(file);
  const ext = blob.type === 'image/webp' ? 'webp' : 'png'; // older Safari can't write WebP
  const { url, error } = await uploadFile(blob, `projects/${slug}-${Date.now()}.${ext}`);
  if (error) throw new Error(error.message);
  return url;
};

/* ---------- Skills ---------- */

export const loadSkills = () => run(supabase.from('skills').select('*').order('display_order', { ascending: true }));

/** Replaces one layer's skills with `names`. New ones go in before old ones come out. */
export const saveLayer = async (layer, names, current) => {
  const old = current.filter((s) => s.category === layer);
  const known = new Map(old.map((s) => [s.name, s]));
  const rows = names.map((name, i) => ({
    id: known.get(name)?.id ?? crypto.randomUUID(),
    name,
    category: layer,
    proficiency: known.get(name)?.proficiency ?? 50, // the table has it; the site never shows it
    display_order: i + 1,
  }));
  mustChange(await run(supabase.from('skills').upsert(rows).select('id')), rows.length);
  const gone = old.filter((s) => !rows.some((r) => r.id === s.id)).map((s) => s.id);
  if (gone.length) mustChange(await run(supabase.from('skills').delete().in('id', gone).select('id')), gone.length);
};

/* ---------- Work ---------- */

export const loadWork = () =>
  run(supabase.from('work_experience').select('*').order('display_order', { ascending: true }));

export const saveWork = async ({ id, company, position, description, start_date, end_date, is_current, display_order }) => {
  const row = {
    company,
    position,
    description,
    start_date: start_date || null, // an empty string is not a date to the database
    end_date: is_current ? null : end_date || null,
    is_current,
    display_order,
  };
  const table = supabase.from('work_experience');
  mustChange(await run(id ? table.update(row).eq('id', id).select('id') : table.insert([row]).select('id')));
};

/** Numbers the jobs in the order given. */
export const saveWorkOrder = async (jobs) => {
  for (const [i, job] of jobs.entries()) {
    if (job.display_order !== i + 1) await saveWork({ ...job, display_order: i + 1 });
  }
};

export const deleteWork = async (id) =>
  mustChange(await run(supabase.from('work_experience').delete().eq('id', id).select('id')));
