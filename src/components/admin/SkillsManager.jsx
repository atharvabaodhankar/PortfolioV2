import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { LAYERS } from '../../data/craft';
import { loadSkills, saveLayer } from '../../lib/admin';
import useUnsaved from '../../hooks/useUnsaved';
import { Field, Loading, Problem } from './ui';

/** The skills in each layer of "Areas of Craft". Saving a layer replaces its built-in list. */
export default function SkillsManager() {
  const notify = useOutletContext();
  const [skills, setSkills] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(
    () =>
      loadSkills().then(
        (rows) => {
          setSkills(rows);
          setError('');
        },
        (err) => setError(err.message)
      ),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  const savedIn = (layer) => {
    const own = (skills ?? []).filter((s) => s.category === layer.name).map((s) => s.name);
    return (own.length ? own : layer.skills).join(', ');
  };
  const valueOf = (layer) => drafts[layer.name] ?? savedIn(layer);
  useUnsaved(LAYERS.some((layer) => valueOf(layer) !== savedIn(layer)));

  if (!skills) return error ? <Problem onRetry={load}>Your skills didn’t load: {error}</Problem> : <Loading />;

  const save = async (e, layer) => {
    e.preventDefault();
    const names = [...new Set(valueOf(layer).split(',').map((s) => s.trim()).filter(Boolean))];
    if (!names.length) {
      setError(`${layer.name} needs at least one skill.`);
      return;
    }
    setBusy(layer.name);
    setError('');
    try {
      await saveLayer(layer.name, names, skills);
      await load();
      setDrafts((d) => Object.fromEntries(Object.entries(d).filter(([key]) => key !== layer.name)));
      notify(`${layer.name} is saved and live.`);
    } catch (err) {
      setError(`That didn’t save: ${err.message}`);
    }
    setBusy('');
  };

  return (
    <>
      <div className="adm-head">
        <h1 className="font-arsenica">Skills</h1>
      </div>
      <p className="adm-hint">
        The six layers of Areas of Craft, top one first. Separate skills with commas, in the order you want them.
      </p>
      {error && <Problem>{error}</Problem>}
      <div className="adm-layers">
        {[...LAYERS].reverse().map((layer) => (
          <form key={layer.name} onSubmit={(e) => save(e, layer)}>
            <Field label={layer.name}>
              <textarea
                rows={2}
                value={valueOf(layer)}
                onChange={(e) => setDrafts((d) => ({ ...d, [layer.name]: e.target.value }))}
              />
            </Field>
            <button
              type="submit"
              className="adm-btn adm-btn-solid"
              aria-label={`Save ${layer.name}`}
              disabled={busy !== '' || valueOf(layer) === savedIn(layer)}
            >
              {busy === layer.name ? 'Saving…' : 'Save'}
            </button>
          </form>
        ))}
      </div>
    </>
  );
}
