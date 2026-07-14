import { Directive, Input, Output, EventEmitter, HostListener, HostBinding } from '@angular/core';

export interface SortEvent { column: string; direction: 'asc' | 'desc' }

@Directive({
  selector: 'th[sortable]',
  standalone: true,
  host: { style: 'cursor:pointer; user-select:none; white-space:nowrap' }
})
export class SortableHeaderDirective {
  @Input() sortable = '';
  @Input() direction: 'asc' | 'desc' | '' = '';
  @Output() sort = new EventEmitter<SortEvent>();

  @HostBinding('attr.aria-sort')
  get ariaSort() { return this.direction || null; }

  /** Icon appended via ::after would need CSS; use a simple getter for inline use instead. */
  get icon(): string {
    if (this.direction === 'asc')  return ' ↑';
    if (this.direction === 'desc') return ' ↓';
    return ' ↕';
  }

  @HostListener('click')
  onClick() {
    this.sort.emit({
      column: this.sortable,
      direction: this.direction === 'asc' ? 'desc' : 'asc'
    });
  }
}
