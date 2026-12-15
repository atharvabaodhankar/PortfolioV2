import { useEffect, useState } from 'react';
import { refreshInOrder } from '../lib/scrollOrder';
import './Experience.css';

/*
 * Work history, managed from the admin panel. Nothing is shown until there is at least one entry.
 */

const year = (date) => (date ? new Date(date).getFullYear() : '');

const period = ({ start_date: start, end_date: end, is_current: current }) => {
  const from = year(start);
  const to = current ? 'now' : year(end);
  if (!from || !to || from === to) return String(from || to);
  return `${from} to ${to}`;
};

export default function Experience() {
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const { supabase } = await import('../lib/supabaseClient');
      const { data, error } = await supabase
        .from('work_experience')
        .select('*')
        .order('display_order', { ascending: true });
      if (error) console.error('Could not load work history:', error);
      else if (alive) setJobs(data || []);
    })();
    return () => {
      alive = false;
    };
  }, []);

  // The section changes the height of the page, so everything below is measured again
  useEffect(() => {
    if (jobs.length) refreshInOrder();
  }, [jobs.length]);

  if (!jobs.length) return null;

  return (
    <section id="experience" className="jobs" aria-labelledby="jobs-title">
      <h2 id="jobs-title" className="font-arsenica">
        Where I’ve worked
      </h2>
      <ol>
        {jobs.map((job) => (
          <li key={job.id}>
            <div>
              <h3 className="font-arsenica">{job.company}</h3>
              <p className="jobs-role">{job.position}</p>
            </div>
            {job.description && <p className="jobs-about">{job.description}</p>}
            <p className="jobs-when">{period(job)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
