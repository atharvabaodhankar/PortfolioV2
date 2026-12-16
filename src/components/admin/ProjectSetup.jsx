import { useState } from 'react';
import { buildProjects } from '../../lib/projectModel';
import { SETUP_SQL } from '../../lib/admin';
import { Problem } from './ui';

/** Shown once, until the database holds everything a project needs. */
export default function ProjectSetup({ stage, rows, error, busy, onCheck, onImport }) {
  const [copied, setCopied] = useState(false);

  if (stage === 'column') {
    return (
      <div className="adm-setup">
        <h1 className="font-arsenica">One step first</h1>
        <p>
          Your database has nowhere to keep a project’s colour, highlights and separate links. Open Supabase, go to SQL
          Editor, paste this and press Run. It adds one empty column and changes nothing else.
        </p>
        <pre tabIndex={0}>{SETUP_SQL}</pre>
        {error && <Problem>{error}</Problem>}
        <div className="adm-actions">
          <button
            type="button"
            className="adm-btn adm-btn-solid"
            onClick={() => navigator.clipboard.writeText(SETUP_SQL).then(() => setCopied(true))}
          >
            {copied ? 'Copied' : 'Copy the SQL'}
          </button>
          <button type="button" className="adm-btn" onClick={onCheck}>
            I’ve run it
          </button>
        </div>
      </div>
    );
  }

  const { projects, showcase } = buildProjects(rows);
  return (
    <div className="adm-setup">
      <h1 className="font-arsenica">Bring your projects in</h1>
      <p>
        This copies all {projects.length} projects into the database, {showcase.length} of them on the home page, in the
        order the site shows now. Visitors won’t see a difference. After that you can change everything here.
      </p>
      <p>
        Older text saved for projects that now have a full write-up, such as PolyStudi and Socio3, is replaced by the
        write-up.
      </p>
      {error && <Problem>That didn’t work: {error}</Problem>}
      <div className="adm-actions">
        <button type="button" className="adm-btn adm-btn-solid" disabled={busy} onClick={onImport}>
          {busy ? 'Copying…' : `Import ${projects.length} projects`}
        </button>
      </div>
    </div>
  );
}
