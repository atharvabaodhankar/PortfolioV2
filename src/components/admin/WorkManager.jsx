import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { deleteWork, loadWork, saveWork, saveWorkOrder } from '../../lib/admin';
import { DeleteDialog, Dialog, Field, Loading, Problem } from './ui';

const BLANK = { company: '', position: '', description: '', start_date: '', end_date: '', is_current: false };

const month = (date) =>
  date ? new Date(date).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';
const period = (job) => [month(job.start_date), job.is_current ? 'now' : month(job.end_date)].filter(Boolean).join(' to ');

/** "Where I’ve worked" on the home page. The section stays hidden while this list is empty. */
export default function WorkManager() {
  const notify = useOutletContext();
  const [jobs, setJobs] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(
    () =>
      loadWork().then(
        (rows) => {
          setJobs(rows);
          setError('');
        },
        (err) => setError(err.message)
      ),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  const work = async (action, done) => {
    setBusy(true);
    setError('');
    try {
      await action();
      await load();
      setEditing(null);
      notify(done);
    } catch (err) {
      setError(err.message);
    }
    setDeleting(null);
    setBusy(false);
  };

  if (!jobs) return error ? <Problem onRetry={load}>Your work history didn’t load: {error}</Problem> : <Loading />;

  const swap = (i, j) => {
    const next = [...jobs];
    [next[i], next[j]] = [next[j], next[i]];
    work(() => saveWorkOrder(next), 'The new order is live.');
  };
  const open = (job) => {
    setError('');
    setEditing(job);
  };
  const end = Math.max(0, ...jobs.map((job) => job.display_order)) + 1;
  const set = (name) => (e) => setEditing((job) => ({ ...job, [name]: e.target.value }));

  return (
    <>
      <div className="adm-head">
        <h1 className="font-arsenica">Work history</h1>
        <button type="button" className="adm-btn adm-btn-solid" onClick={() => open({ ...BLANK, display_order: end })}>
          Add a job
        </button>
      </div>
      {error && !editing && <Problem>That didn’t save: {error}</Problem>}

      {jobs.length === 0 ? (
        <p className="adm-hint">Nothing here yet, so the home page leaves this section out. It appears with your first job.</p>
      ) : (
        <ol className="adm-rows">
          {jobs.map((job, i) => (
            <li key={job.id} className="adm-row adm-row-plain">
              <div className="adm-row-text">
                <button type="button" onClick={() => open(job)}>
                  {job.company}
                </button>
                <p>{[job.position, period(job)].filter(Boolean).join(', ')}</p>
              </div>
              <div className="adm-row-tools">
                <button type="button" aria-label={`Move ${job.company} up`} disabled={busy || i === 0} onClick={() => swap(i, i - 1)}>
                  <ArrowUp aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Move ${job.company} down`}
                  disabled={busy || i === jobs.length - 1}
                  onClick={() => swap(i, i + 1)}
                >
                  <ArrowDown aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="adm-row-toggle"
                  aria-label={`Delete ${job.company}`}
                  onClick={() => setDeleting(job)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}

      {editing && (
        <Dialog title={editing.id ? 'Edit job' : 'New job'} onClose={() => setEditing(null)}>
          <form
            className="adm-fields"
            onSubmit={(e) => {
              e.preventDefault();
              work(() => saveWork(editing), `${editing.company} is saved and live.`);
            }}
          >
            <Field label="Company">
              <input value={editing.company} onChange={set('company')} required />
            </Field>
            <Field label="Role">
              <input value={editing.position} onChange={set('position')} required />
            </Field>
            <Field label="What you did">
              <textarea value={editing.description ?? ''} onChange={set('description')} rows={4} />
            </Field>
            <div className="adm-pair">
              <Field label="Started">
                <input type="date" value={editing.start_date ?? ''} onChange={set('start_date')} required />
              </Field>
              {!editing.is_current && (
                <Field label="Ended">
                  <input
                    type="date"
                    value={editing.end_date ?? ''}
                    min={editing.start_date || undefined}
                    onChange={set('end_date')}
                    required
                  />
                </Field>
              )}
            </div>
            <label className="adm-check">
              <input
                type="checkbox"
                checked={editing.is_current}
                onChange={(e) => setEditing((job) => ({ ...job, is_current: e.target.checked }))}
              />
              I still work here
            </label>
            {error && <Problem>That didn’t save: {error}</Problem>}
            <div className="adm-actions">
              <button type="submit" className="adm-btn adm-btn-solid" disabled={busy}>
                {busy ? 'Saving…' : 'Save'}
              </button>
              <button type="button" className="adm-btn" onClick={() => setEditing(null)}>
                Cancel
              </button>
            </div>
          </form>
        </Dialog>
      )}
      {deleting && (
        <DeleteDialog
          name={deleting.company}
          busy={busy}
          onClose={() => setDeleting(null)}
          onDelete={() => work(() => deleteWork(deleting.id), `${deleting.company} is deleted.`)}
        />
      )}
    </>
  );
}
