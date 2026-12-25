import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { UserService } from 'src/app/services/user.service';

import { UserDetailsComponent } from './user-details.component';

describe('UserDetailsComponent', () => {
  let component: UserDetailsComponent;
  let fixture: ComponentFixture<UserDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UserDetailsComponent ],
      imports: [FormsModule],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: { user: { username: 'user@example.com', name: 'Test', lastname: 'User', address: 'Address', city: 'City', state: 'State', phoneNum: '123', role: 'USER' } } },
        { provide: MatDialogRef, useValue: { close: jasmine.createSpy('close') } },
        { provide: UserService, useValue: {} }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UserDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('sends a password only while both entries match', () => {
    component.newPass = 'new-secret';
    component.repeatPass = 'new-secret';
    component.comparePass();
    expect(component.user.password).toBe('new-secret');
    component.newPass = 'different';
    component.comparePass();
    expect(component.isSame).toBeFalse();
    expect(component.user.password).toBe('');
  });
});
