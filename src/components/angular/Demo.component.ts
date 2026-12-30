import { Component, Input } from '@angular/core';
import type { OnInit, OnChanges, AfterViewInit, OnDestroy } from '@angular/core';
import { log, subscribe } from '../../lib/lifecycle.js';

@Component({
  selector: 'lc-child', standalone: true,
  template: `<button (click)="add()">Count {{ count }} (+{{ step }})</button>`,
})
class Child implements OnInit, OnChanges, AfterViewInit, OnDestroy {
  @Input() step = 1;
  count = 0;
  private stop = () => {};
  ngOnInit() { log('Angular', 'init', 'ngOnInit'); }
  ngAfterViewInit() { log('Angular', 'mount', 'ngAfterViewInit'); this.stop = subscribe('Angular'); }
  ngOnChanges(c: any) { if (!c.step.firstChange) log('Angular', 'update', 'ngOnChanges (input)'); }
  add() { this.count += this.step; log('Angular', 'update', 'click → change detection'); }
  ngOnDestroy() { this.stop(); }
}

@Component({
  selector: 'lc-demo', standalone: true, imports: [Child],
  template: `<div>@if (show) { <lc-child [step]="step" /> }
    <button (click)="step = step + 1">Change prop</button>
    <button (click)="show = !show">{{ show ? 'Unmount' : 'Mount' }}</button></div>`,
})
export default class Demo { show = true; step = 1; }
