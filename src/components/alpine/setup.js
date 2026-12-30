import { log, subscribe } from '../../lib/lifecycle';
export default (Alpine) => {
  Alpine.data('child', () => ({
    count: 0,
    init() {
      log('Alpine', 'init', 'init()');
      this.$nextTick(() => { log('Alpine', 'mount', '$nextTick'); this.stop = subscribe('Alpine'); });
      this.$watch('count', () => log('Alpine', 'update', '$watch count'));
      this.$watch('step', () => log('Alpine', 'update', '$watch step'));
    },
    destroy() { this.stop?.(); },
  }));
};
