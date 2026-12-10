import { LANES } from '../config.js';

export class InputManager {
  constructor(root, actions) {
    this.abort = new AbortController();
    const { signal } = this.abort;
    root.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.lane !== undefined) actions.sort(Number(button.dataset.lane));
      if (button.dataset.action) actions.action(button.dataset.action);
      if (button.dataset.panel) actions.panel(button.dataset.panel);
    }, { signal });
    document.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || document.querySelector('dialog[open]')) return;
      const key = event.key.toLowerCase();
      const lane = LANES.findIndex(info => key === info.code.toLowerCase() || key === info.key.toLowerCase());
      if (lane !== -1 && actions.playing()) {
        event.preventDefault();
        if (!event.repeat) actions.sort(lane);
        return;
      }
      if (event.repeat || event.target.matches('input, select, textarea')) return;
      if (key === 'escape') actions.action('pause');
      if (key === 'm') actions.action('sound');
      if (key === 'enter' && !event.target.closest('button, a')) actions.action('enter');
    }, { signal });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) actions.hide();
    }, { signal });
  }

  destroy() { this.abort.abort(); }
}
