import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ElectoralFormComponent } from './electoral-form.component';

describe('ElectoralFormComponent', () => {
  let component: ElectoralFormComponent;
  let fixture: ComponentFixture<ElectoralFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ElectoralFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ElectoralFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
