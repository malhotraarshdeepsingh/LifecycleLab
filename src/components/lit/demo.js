import { LitElement, html, css } from 'lit';
import { log, subscribe } from '../../lib/lifecycle';

class Child extends LitElement {
  static styles = css`button { font: inherit; cursor: pointer; margin-bottom: 6px; padding: 5px 13px; border-radius: 8px; border: 1px solid var(--line); background: var(--bg); color: var(--ink); }`;
  static properties = { step: {}, count: { state: true } };
  constructor() { super(); this.step = 1; this.count = 0; log('Lit', 'init', 'constructor'); }
  connectedCallback() { super.connectedCallback(); this.stop = subscribe('Lit'); }
  firstUpdated() { log('Lit', 'mount', 'firstUpdated'); }
  updated() { if (this.ready) log('Lit', 'update', 'updated'); this.ready = true; }
  disconnectedCallback() { this.stop(); super.disconnectedCallback(); }
  render() { return html`<button @click=${() => (this.count += this.step)}>Count ${this.count} (+${this.step})</button>`; }
}
class Demo extends LitElement {
  static properties = { show: { state: true }, step: { state: true } };
  constructor() { super(); this.show = true; this.step = 1; }
  createRenderRoot() { return this; }
  render() {
    return html`<div>${this.show ? html`<lc-lit-child .step=${this.step}></lc-lit-child>` : ''}
      <button @click=${() => this.step++}>Change prop</button>
      <button @click=${() => (this.show = !this.show)}>${this.show ? 'Unmount' : 'Mount'}</button></div>`;
  }
}
customElements.define('lc-lit-child', Child);
customElements.define('lc-lit', Demo);
