import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { DEFAULT_COLOR, projectColors } from '../../data/projectColors';
import { projectImage } from '../../lib/projectImage';
import { getSlug } from '../../lib/slug';
import { deleteProject, loadRows, mayLeave, removeImage, saveProject, uploadScreenshot } from '../../lib/admin';
import useUnsaved from '../../hooks/useUnsaved';
import { DeleteDialog, Field, Loading, Problem } from './ui';

const HEX = /^#[0-9a-f]{6}$/i;
const split = (text, by) =>
  text
    .split(by)
    .map((s) => s.trim())
    .filter(Boolean);

const toForm = (row) => {
  const d = row?.details ?? {};
  return {
    title: row?.title ?? '',
    lead: d.lead ?? '',
    category: row?.category ?? '',
    description: row?.description ?? '',
    highlights: (d.highlights ?? []).join('\n'),
    tech: (row?.technologies ?? []).join(', '),
    live: d.live ?? '',
    github: d.github ?? '',
    image: row?.image_url ?? '',
    color: d.color ?? DEFAULT_COLOR,
    codeFile: d.code?.file ?? '',
    codeText: d.code?.text ?? '',
    seoTitle: d.seoTitle ?? '',
    seoDescription: d.seoDescription ?? '',
    featured: row?.is_featured ?? false,
  };
};

export default function ProjectEditor() {
  const { id } = useParams();
  const [loaded, setLoaded] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    loadRows().then(
      (result) => alive && setLoaded(result),
      (err) => alive && setError(err.message)
    );
    return () => {
      alive = false;
    };
  }, [id]);

  if (error) return <Problem>This project didn’t load: {error}</Problem>;
  if (!loaded) return <Loading />;
  // Until the import has run, a saved project would be the only one on the site
  if (loaded.stage !== 'ready') return <Navigate to="/admin/projects" replace />;
  const row = loaded.rows.find((r) => r.id === id);
  if (id !== 'new' && !row) return <Problem>This project isn’t in the database any more.</Problem>;
  return <Editor key={id} row={row} rows={loaded.rows} />;
}

function Editor({ row, rows }) {
  const navigate = useNavigate();
  const notify = useOutletContext();
  const [start] = useState(() => toForm(row));
  const [form, setForm] = useState(start);
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const put = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  const set = (name) => (e) => put(name, e.target.value);

  const picked = useMemo(() => (file ? URL.createObjectURL(file) : ''), [file]);
  useEffect(() => () => picked && URL.revokeObjectURL(picked), [picked]);

  const dirty = file !== null || Object.keys(start).some((key) => start[key] !== form[key]);
  useUnsaved(dirty);

  // The address never changes after the first save, so links to the page keep working
  const slug = row ? row.details.slug : getSlug(form.title);
  const name = form.title.split(' — ')[0].trim();
  const categories = [...new Set(rows.map((r) => r.category).filter(Boolean))];
  const lastOnHome = row?.is_featured && rows.filter((r) => r.is_featured).length === 1;
  const shot = picked || form.image;

  const problemWith = () => {
    if (!slug || slug === 'new') return 'the name needs a few more letters or numbers.';
    if (!row && rows.some((r) => r.details.slug === slug)) return 'another project already has this name.';
    if (!HEX.test(form.color)) return 'the colour should look like #006b45.';
    return '';
  };

  const save = async (e) => {
    e.preventDefault();
    const problem = problemWith();
    setError(problem);
    if (problem) return;

    setBusy(true);
    let uploaded = '';
    try {
      if (file) uploaded = await uploadScreenshot(file, slug);
      const image = uploaded || form.image;
      // New arrivals in either list go to its end
      const joins = !row || row.is_featured !== form.featured;
      const end = Math.max(0, ...rows.map((r) => r.display_order)) + 1;
      await saveProject({
        id: row?.id ?? crypto.randomUUID(),
        title: form.title.trim(),
        subtitle: row?.subtitle || form.lead.trim(),
        description: form.description.trim(),
        image_url: image,
        link: form.live.trim() || form.github.trim(),
        category: form.category.trim(),
        technologies: split(form.tech, ','),
        is_featured: form.featured,
        display_order: joins ? end : row.display_order,
        details: {
          slug,
          lead: form.lead.trim(),
          highlights: split(form.highlights, '\n'),
          github: form.github.trim(),
          live: form.live.trim(),
          color: form.color.toLowerCase(),
          code: form.codeText.trim() ? { file: form.codeFile.trim() || 'example', text: form.codeText.trimEnd() } : null,
          seoTitle: form.seoTitle.trim(),
          seoDescription: form.seoDescription.trim(),
        },
      });
      if (row?.image_url && row.image_url !== image) await removeImage(row.image_url);
      notify(`${name} is saved and live.`);
      navigate('/admin/projects');
    } catch (err) {
      if (uploaded) await removeImage(uploaded);
      setError(err.message);
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await deleteProject(row);
      notify(`${name} is deleted.`);
      navigate('/admin/projects');
    } catch (err) {
      setError(err.message);
      setDeleting(false);
      setBusy(false);
    }
  };

  return (
    <form className="adm-editor" onSubmit={save}>
      <div className="adm-head">
        <h1 className="font-arsenica">{row ? name || 'Untitled' : 'New project'}</h1>
        {row && (
          <a href={`/projects/${slug}`} target="_blank" rel="noopener noreferrer">
            See its page
          </a>
        )}
      </div>

      <div className="adm-editor-cols">
        <div className="adm-fields">
          <Field label="Name">
            <input value={form.title} onChange={set('title')} required maxLength={90} />
          </Field>
          <Field label="In one sentence" hint="Shown beside the name on the home page, and under it everywhere else.">
            <textarea value={form.lead} onChange={set('lead')} rows={2} required maxLength={200} />
          </Field>
          <Field label="Type" hint="Becomes a filter on the All projects page.">
            <input value={form.category} onChange={set('category')} list="adm-types" required />
          </Field>
          <datalist id="adm-types">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <Field label="Built with" hint="Separate with commas. The home page shows the first four.">
            <input value={form.tech} onChange={set('tech')} />
          </Field>
          <Field label="Live link">
            <input type="url" value={form.live} onChange={set('live')} placeholder="https://" />
          </Field>
          <Field label="Code link">
            <input type="url" value={form.github} onChange={set('github')} placeholder="https://github.com/" />
          </Field>
          <Field label="The story" hint="Leave an empty line between paragraphs.">
            <textarea value={form.description} onChange={set('description')} rows={10} />
          </Field>
          <Field label="Worth knowing" hint="One point per line.">
            <textarea value={form.highlights} onChange={set('highlights')} rows={5} />
          </Field>

          <details className="adm-more">
            <summary>Code sample</summary>
            <Field label="File name">
              <input value={form.codeFile} onChange={set('codeFile')} placeholder="App.jsx" />
            </Field>
            <Field label="Code" hint="Takes the screenshot’s place when there isn’t one.">
              <textarea className="adm-code" value={form.codeText} onChange={set('codeText')} rows={10} spellCheck="false" />
            </Field>
          </details>
          <details className="adm-more">
            <summary>How it looks on Google</summary>
            <Field label="Title" hint="Leave empty to use the project’s name.">
              <input value={form.seoTitle} onChange={set('seoTitle')} maxLength={90} />
            </Field>
            <Field
              label="Description"
              hint="Leave empty to use the start of the story. Link previews pick this up the next time the site is deployed."
            >
              <textarea value={form.seoDescription} onChange={set('seoDescription')} rows={3} maxLength={300} />
            </Field>
          </details>
        </div>

        <div className="adm-side">
          <div className="adm-preview" style={projectColors(form.color)} aria-hidden="true">
            <p className="adm-preview-name font-arsenica">{name || 'Name'}</p>
            <p className="adm-preview-lead">{form.lead || 'In one sentence'}</p>
            {shot ? (
              <img {...(picked ? { src: picked } : projectImage(shot, 900))} alt="" />
            ) : (
              <pre>{form.codeText || 'No screenshot yet'}</pre>
            )}
          </div>

          <div className="adm-actions">
            <label className="adm-btn adm-upload">
              {shot ? 'Change screenshot' : 'Add a screenshot'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => e.target.files[0] && setFile(e.target.files[0])}
              />
            </label>
            {shot && (
              <button
                type="button"
                className="adm-btn"
                onClick={() => {
                  setFile(null);
                  put('image', '');
                }}
              >
                Remove
              </button>
            )}
          </div>

          <div className="adm-color">
            <input
              type="color"
              aria-label="Pick a background colour"
              value={HEX.test(form.color) ? form.color : DEFAULT_COLOR}
              onChange={set('color')}
            />
            <Field label="Background colour" hint="The project’s own main colour works best.">
              <input value={form.color} onChange={set('color')} spellCheck="false" />
            </Field>
          </div>

          <label className="adm-check">
            <input
              type="checkbox"
              checked={form.featured}
              disabled={lastOnHome}
              onChange={(e) => put('featured', e.target.checked)}
            />
            Show on the home page
          </label>
        </div>
      </div>

      {error && <Problem>That didn’t save: {error}</Problem>}
      <div className="adm-publish">
        <button type="submit" className="adm-btn adm-btn-solid" disabled={busy || !dirty}>
          {busy ? 'Saving…' : 'Save'}
        </button>
        <Link to="/admin/projects" className="adm-btn" onClick={(e) => !mayLeave() && e.preventDefault()}>
          Back
        </Link>
        {row && !lastOnHome && (
          <button type="button" className="adm-delete" disabled={busy} onClick={() => setDeleting(true)}>
            Delete project
          </button>
        )}
      </div>
      {deleting && <DeleteDialog name={name} busy={busy} onDelete={remove} onClose={() => setDeleting(false)} />}
    </form>
  );
}
