// "full" shows the 3D name, "simple" shows still letters with the same content.
export type View = 'full' | 'simple';

/** Runs before the first paint. A saved choice wins, then reduced motion, data saver and missing WebGL. */
export const VIEW_SCRIPT = `(function(d,v){try{v=localStorage.getItem('view')}catch(e){}
if(v!=='full'&&v!=='simple'){var c=navigator.connection;v=matchMedia('(prefers-reduced-motion: reduce)').matches||(c&&c.saveData)||!window.WebGL2RenderingContext?'simple':'full'}
d.dataset.view=v})(document.documentElement)`;

const listeners = new Set<() => void>();

export const readView = () => (document.documentElement.dataset.view === 'full' ? 'full' : 'simple');
export const serverView = (): View => 'simple';
export function subscribeView(cb: () => void) {
  listeners.add(cb);
  return () => void listeners.delete(cb);
}
export function setView(view: View, remember = true) {
  document.documentElement.dataset.view = view;
  if (remember) {
    try {
      localStorage.setItem('view', view);
    } catch {} // Private mode: the choice lasts until the page is closed.
  }
  listeners.forEach((l) => l());
}
