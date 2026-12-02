import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
    selector: 'app-html-sanitizer',
    template: '<div class="container"><div [innerHTML]="transformHTML(this.html)" [class]="class"></div></div>',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class HtmlSanitizerComponent {
  String = String;

  @Input() html!: String | undefined;
  @Input() class!: String | undefined;

  constructor(
    public sanitizer: DomSanitizer,
  ) { }

  transformHTML(html: any) {
    if (html === undefined || html === null) {
      return '';
    }
    return this.sanitizer.bypassSecurityTrustHtml(String(html))
  }

}
