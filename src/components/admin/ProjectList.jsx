import { useCallback, useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { SHEETS } from '../../data/showcase';
import { projectImage } from '../../lib/projectImage';
import { fromManagedRow } from '../../lib/projectModel';
import { importProjects, loadRows, mayLeave, saveOrder } from '../../lib/admin';
import useUnsaved from '../../hooks/useUnsaved';
import ProjectSetup from './ProjectSetup';
import { Loading, Problem } from './ui';

/*
 * Which projects are on the home page, and the order of everything. Moves stay here until
 * "Publish", so the live site never shows a half-finished order. `rows` always has the home-page
 * projects first.
 */

const guard = (e) => {
  if (!mayLeave()) e.preventDefault();
};

export default function ProjectList() {
  const notify = useOutletContext();
  const [loaded, setLoaded] = useState(null);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [dragged, setDragged] = useState(null);

  const load = useCallback(
    () =>
      loadRows().then(
        (result) => {
          setLoaded(result);
          setRows(result.rows);
          setError('');
        },
        (err) => setError(err.message)
      ),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  const changed =
    loaded?.stage === 'ready' &&
    rows.some((row, i) => row.id !== loaded.rows[i].id || row.is_featured !== loaded.rows[i].is_featured);
  useUnsaved(changed);

  const work = async (action, done) => {
    setBusy(true);
    setError('');
    try {
      await action();
      await load();
      notify(done);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  if (!loaded) return error ? <Problem onRetry={load}>Your projects didn’t load: {error}</Problem> : <Loading />;
  if (loaded.stage !== 'ready') {
    return (
      <ProjectSetup
        {...loaded}
        error={error}
        busy={busy}
        onCheck={load}
        onImport={() => work(() => importProjects(loaded.rows), 'Done. This panel now runs your projects.')}
      />
    );
  }

  const home = rows.filter((row) => row.is_featured);
  const rest = rows.filter((row) => !row.is_featured);

  const move = (id, to) =>
    setRows((list) => {
      const next = [...list];
      const [row] = next.splice(
        list.findIndex((r) => r.id === id),
        1
      );
      next.splice(to, 0, row);
      return next;
    });

  // Joining or leaving the home page lands at the border between the two lists
  const toggle = (id) =>
    setRows((list) => {
      const row = list.find((r) => r.id === id);
      const next = list.filter((r) => r.id !== id);
      next.splice(next.filter((r) => r.is_featured).length, 0, { ...row, is_featured: !row.is_featured });
      return next;
    });

  // `offset` is where the group starts in the full list
  const renderRows = (group, offset) =>
    group.map((row, i) => {
      const { name, lead, image, color } = fromManagedRow(row);
      const place = offset + i;
      return (
        <li
          key={row.id}
          className={`adm-row${dragged === row.id ? ' is-dragged' : ''}`}
          draggable
          onDragStart={(e) => {
            e.dataTransfer.effectAllowed = 'move';
            setDragged(row.id);
          }}
          onDragEnter={() => {
            const item = rows.find((r) => r.id === dragged);
            if (item && item.id !== row.id && item.is_featured === row.is_featured) move(item.id, place);
          }}
          onDragOver={(e) => e.preventDefault()}
          onDragEnd={() => setDragged(null)}
        >
          <span className="adm-place">{i + 1}</span>
          <span className="adm-thumb" style={{ background: color }}>
            {image && <img {...projectImage(image, 320)} alt="" loading="lazy" draggable="false" />}
          </span>
          <div className="adm-row-text">
            <Link to={`/admin/projects/${row.id}`} draggable="false" onClick={guard}>
              {name}
            </Link>
            <p>{lead}</p>
          </div>
          <div className="adm-row-tools">
            <button type="button" aria-label={`Move ${name} up`} disabled={i === 0} onClick={() => move(row.id, place - 1)}>
              <ArrowUp aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={`Move ${name} down`}
              disabled={i === group.length - 1}
              onClick={() => move(row.id, place + 1)}
            >
              <ArrowDown aria-hidden="true" />
            </button>
            <button
              type="button"
              className="adm-row-toggle"
              aria-label={row.is_featured ? `Take ${name} off the home page` : `Put ${name} on the home page`}
              disabled={row.is_featured && home.length === 1}
              onClick={() => toggle(row.id)}
            >
              {row.is_featured ? 'Take off' : 'Put on home'}
            </button>
          </div>
        </li>
      );
    });

  const homeRows = renderRows(home, 0);

  return (
    <>
      <div className="adm-head">
        <h1 className="font-arsenica">Projects</h1>
        <Link to="/admin/projects/new" className="adm-btn adm-btn-solid" onClick={guard}>
          Add a project
        </Link>
      </div>
      {error && <Problem>That didn’t save: {error}</Problem>}

      <section className="adm-section">
        <h2>On the home page</h2>
        <p className="adm-hint">
          The first {SHEETS} get a full screen each. Any after that sit in smaller rows of two. Drag to reorder, or use
          the arrows.
        </p>
        <ol className="adm-rows">{homeRows.slice(0, SHEETS)}</ol>
        {home.length > SHEETS && (
          <>
            <h3 className="adm-divider">Smaller, side by side</h3>
            <ol className="adm-rows" start={SHEETS + 1}>
              {homeRows.slice(SHEETS)}
            </ol>
          </>
        )}
      </section>

      <section className="adm-section">
        <h2>Only in All projects</h2>
        {rest.length > 0 ? (
          <ol className="adm-rows">{renderRows(rest, home.length)}</ol>
        ) : (
          <p className="adm-hint">Every project is on the home page.</p>
        )}
      </section>

      {changed && (
        <div className="adm-publish">
          <p>The new order isn’t live yet.</p>
          <button
            type="button"
            className="adm-btn adm-btn-solid"
            disabled={busy}
            onClick={() => work(() => saveOrder(rows, loaded.rows), 'Published. The site shows the new order.')}
          >
            {busy ? 'Publishing…' : 'Publish'}
          </button>
          <button type="button" className="adm-btn" disabled={busy} onClick={() => setRows(loaded.rows)}>
            Undo
          </button>
        </div>
      )}
    </>
  );
}
