import CoursePlatform from './Current';
import './Premium.css';

/**
 * The extracted student workspace remains the source of truth for its lesson,
 * notes, completion, search, and sign-out behavior. This frame changes only its
 * visual system.
 */
export function Premium() {
  return (
    <div className="premium-portal">
      <CoursePlatform userId="preview-student" />
    </div>
  );
}