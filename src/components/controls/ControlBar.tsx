import { sections } from '../../content/lessons/sections';
import { usePresentation } from '../../state/presentation-store';
import { useSceneCommands } from '../../state/scene-commands';

export function ControlBar() {
  const s = usePresentation();
  const isFirst = s.sectionIndex === 0;
  const isLast = s.sectionIndex === sections.length - 1;
  return (
    <footer className="controlbar" aria-label="פקדי הצגה">
      <div className="cb-group">
        <button type="button" className="nav-btn" onClick={s.prev} disabled={isFirst} data-testid="prev">
          <span aria-hidden="true">→</span> הקודם
        </button>
        <span className="cb-progress" aria-live="polite">
          חלק {s.sectionIndex + 1} מתוך {sections.length}
        </span>
        <button type="button" className="nav-btn primary" onClick={s.next} disabled={isLast} data-testid="next">
          הבא <span aria-hidden="true">←</span>
        </button>
      </div>

      <div className="cb-group">
        <button
          type="button"
          className="tool-btn"
          aria-pressed={s.paused}
          onClick={s.togglePaused}
          data-testid="pause"
          title="מקש רווח"
        >
          {s.paused ? '▶ המשך' : '❚❚ השהיה'}
        </button>
        <button type="button" className="tool-btn" onClick={s.replay} data-testid="replay">
          ↺ הפעלה מחדש
        </button>
        <button type="button" className="tool-btn" onClick={s.resetVisualization} data-testid="reset">
          ⟲ איפוס תצוגה
        </button>
      </div>

      <div className="cb-group">
        <div className="segmented" role="radiogroup" aria-label="רמת הסבר">
          <button
            type="button"
            role="radio"
            aria-checked={s.detail === 'simple'}
            className={s.detail === 'simple' ? 'is-on' : ''}
            onClick={() => s.setDetail('simple')}
            data-testid="detail-simple"
          >
            הסבר פשוט
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={s.detail === 'detailed'}
            className={s.detail === 'detailed' ? 'is-on' : ''}
            onClick={() => s.setDetail('detailed')}
            data-testid="detail-detailed"
          >
            הסבר מפורט
          </button>
        </div>
        <label className="switch">
          <input
            type="checkbox"
            checked={s.reducedMotion}
            onChange={(e) => s.setReducedMotion(e.target.checked)}
            data-testid="reduced-motion"
          />
          <span>תנועה מופחתת</span>
        </label>
      </div>
    </footer>
  );
}

export function SceneToolbar({ onReset }: { onReset?: () => void }) {
  const issue = useSceneCommands((s) => s.issue);
  const reset = usePresentation((s) => s.resetVisualization);
  return (
    <div className="scene-toolbar" role="toolbar" aria-label="שליטה במודל התלת-ממדי">
      <button type="button" onClick={() => issue('zoomIn')} aria-label="התקרבות" title="התקרבות">＋</button>
      <button type="button" onClick={() => issue('zoomOut')} aria-label="התרחקות" title="התרחקות">－</button>
      <button type="button" onClick={() => issue('rotateRight')} aria-label="סיבוב ימינה" title="סיבוב ימינה">⟳</button>
      <button type="button" onClick={() => issue('rotateLeft')} aria-label="סיבוב שמאלה" title="סיבוב שמאלה">⟲</button>
      <button type="button" onClick={() => issue('rotateUp')} aria-label="הטיה למעלה" title="הטיה למעלה">↑</button>
      <button type="button" onClick={() => issue('rotateDown')} aria-label="הטיה למטה" title="הטיה למטה">↓</button>
      <button type="button" onClick={onReset ?? reset} aria-label="איפוס מבט" title="איפוס מבט">⌂</button>
    </div>
  );
}
